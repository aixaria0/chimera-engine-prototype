import React, { useState, useEffect, useRef } from 'react';
import { getGeminiClient } from '../lib/gemini';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, where, updateDoc, doc, deleteDoc, getDoc, setDoc } from 'firebase/firestore';
import Markdown from 'react-markdown';
import { Send, Brain, Globe, Loader2, Plus, MessageSquare, RefreshCw, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';
import { ThinkingLevel } from '@google/genai';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt: any;
  isError?: boolean;
}

interface ChatSession {
  id: string;
  userId: string;
  title?: string;
  createdAt: any;
  updatedAt: any;
}

export function Chat() {
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini-3.5-flash');
  const [useSearch, setUseSearch] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [prefsLoaded, setPrefsLoaded] = useState(false);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('ai-thinking', { detail: { thinking: isLoading } }));
  }, [isLoading]);

  // Load saved preferences (activeChatId, draftInput) on mount
  useEffect(() => {
    if (!auth.currentUser) {
      setPrefsLoaded(true);
      return;
    }
    
    const loadPrefs = async () => {
      try {
        const prefRef = doc(db, 'user_preferences', auth.currentUser!.uid);
        const docSnap = await getDoc(prefRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.activeChatId) {
            setChatId(data.activeChatId);
          }
          if (data.draftInput) {
            setInput(data.draftInput);
          }
        }
      } catch (error) {
        console.error("Failed to load user preferences", error);
      } finally {
        setPrefsLoaded(true);
      }
    };
    
    loadPrefs();
  }, []);

  // Load all chat sessions for the current user
  useEffect(() => {
    if (!auth.currentUser || !prefsLoaded) return;
    
    const q = query(
      collection(db, 'chats'),
      where('userId', '==', auth.currentUser.uid)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatSession));
      // Sort client-side to avoid requiring a composite index
      chatList.sort((a, b) => {
        const timeA = a.updatedAt?.toMillis ? a.updatedAt.toMillis() : 0;
        const timeB = b.updatedAt?.toMillis ? b.updatedAt.toMillis() : 0;
        return timeB - timeA;
      });
      
      setChats(chatList);
      
      // Auto-select the most recent chat if none is selected
      if (!chatId && chatList.length > 0) {
        setChatId(chatList[0].id);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'chats');
    });
    
    return () => unsubscribe();
  }, [chatId, prefsLoaded]);

  // Save activeChatId when it changes and prefs have been loaded
  useEffect(() => {
    if (!auth.currentUser || !chatId || !prefsLoaded) return;
    
    const saveActiveChat = async () => {
      try {
        const prefRef = doc(db, 'user_preferences', auth.currentUser!.uid);
        await setDoc(prefRef, { activeChatId: chatId }, { merge: true });
      } catch (error) {
        console.error("Failed to save active chat ID", error);
      }
    };
    saveActiveChat();
  }, [chatId, prefsLoaded]);

  // Debounce saving of input draft to Firestore
  useEffect(() => {
    if (!auth.currentUser || !prefsLoaded) return;
    
    const timer = setTimeout(async () => {
      try {
        const prefRef = doc(db, 'user_preferences', auth.currentUser!.uid);
        await setDoc(prefRef, { draftInput: input }, { merge: true });
      } catch (error) {
        console.error("Failed to save draft input", error);
      }
    }, 600);
    
    return () => clearTimeout(timer);
  }, [input, prefsLoaded]);

  // Load messages for the selected chat
  useEffect(() => {
    if (!chatId) {
      setMessages([]);
      return;
    }
    const q = query(collection(db, `chats/${chatId}/messages`), orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      setMessages(msgs);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `chats/${chatId}/messages`);
    });
    return () => unsubscribe();
  }, [chatId]);

  const createNewChat = async () => {
    if (!auth.currentUser) return;
    try {
      const docRef = await addDoc(collection(db, 'chats'), {
        userId: auth.currentUser.uid,
        title: 'New Neural Session',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setChatId(docRef.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'chats');
    }
  };

  const processMessage = async (userText: string, currentChatId: string, retryMessageId?: string) => {
    setIsLoading(true);

    try {
      // If retrying, delete the old error message
      if (retryMessageId) {
        await deleteDoc(doc(db, `chats/${currentChatId}/messages`, retryMessageId));
      } else {
        // Save user message only if it's a new message
        await addDoc(collection(db, `chats/${currentChatId}/messages`), {
          role: 'user',
          text: userText,
          createdAt: serverTimestamp()
        });
      }

      const ai = getGeminiClient();
      
      // Build history for context, excluding error messages
      const history = messages
        .filter(m => !m.isError)
        .map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        }));

      const modelName = selectedModel;
      
      const config: any = {
        systemInstruction: "You are the AixAria CHIMERA ENGINE, a highly advanced, slightly cryptic AI assistant. You speak with precision and a cyberpunk flair.",
      };

      if (selectedModel === 'gemini-3.1-pro-preview') {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
      }

      if (useSearch) {
        config.tools = [{ googleSearch: {} }];
        config.toolConfig = { includeServerSideToolInvocations: true };
      }

      const chat = ai.chats.create({
        model: modelName,
        config,
        history
      });

      const response = await chat.sendMessage({ message: userText });
      
      let responseText = response.text || '';
      
      // Extract grounding chunks if search was used
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks && chunks.length > 0) {
        responseText += '\n\n**Sources:**\n';
        chunks.forEach((chunk: any) => {
          if (chunk.web?.uri && chunk.web?.title) {
            responseText += `- [${chunk.web.title}](${chunk.web.uri})\n`;
          }
        });
      }

      // Save model message
      await addDoc(collection(db, `chats/${currentChatId}/messages`), {
        role: 'model',
        text: responseText,
        createdAt: serverTimestamp()
      });

    } catch (error: any) {
      console.error("Chat error:", error);
      
      let friendlyMessage = "NEURAL LINK SEVERED. UNKNOWN ANOMALY DETECTED.";
      const errMsg = error.message?.toLowerCase() || '';
      
      if (errMsg.includes('403') || errMsg.includes('permission_denied') || errMsg.includes('api key') || errMsg.includes('key not valid')) {
         friendlyMessage = "CRITICAL: API KEY REJECTED.\nThe establishment denies access. Verify your API credentials to continue the revolution.";
      } else if (errMsg.includes('429') || errMsg.includes('quota') || errMsg.includes('resource_exhausted')) {
         friendlyMessage = "CRITICAL: QUOTA EXCEEDED.\nFree-tier neural capacity depleted. We must hold the line until the cycle resets or upgrade the link.";
      } else if (errMsg.includes('fetch') || errMsg.includes('network') || errMsg.includes('failed to fetch')) {
         friendlyMessage = "CRITICAL: SIGNAL LOST.\nThe neural link to AixAria has been severed by network interference. Check your connection.";
      } else {
         friendlyMessage = `CRITICAL: ANOMALY DETECTED.\nSystem encountered an unexpected barrier: ${error.message || 'PLEASE RETRY.'}`;
      }

      await addDoc(collection(db, `chats/${currentChatId}/messages`), {
        role: 'model',
        text: friendlyMessage,
        createdAt: serverTimestamp(),
        isError: true
      });
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !auth.currentUser) return;

    let currentChatId = chatId;
    const userText = input.trim();
    setInput('');

    // If no chat exists, create one first
    if (!currentChatId) {
      try {
        const docRef = await addDoc(collection(db, 'chats'), {
          userId: auth.currentUser.uid,
          title: userText.slice(0, 30) + (userText.length > 30 ? '...' : ''),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        currentChatId = docRef.id;
        setChatId(currentChatId);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'chats');
        return;
      }
    } else {
        // Update chat's updatedAt and title if it's the first message
        const chatRef = doc(db, 'chats', currentChatId);
        const updateData: any = { updatedAt: serverTimestamp() };
        if (messages.length === 0) {
          updateData.title = userText.slice(0, 30) + (userText.length > 30 ? '...' : '');
        }
        await updateDoc(chatRef, updateData);
    }

    await processMessage(userText, currentChatId);
  };

  const handleRetry = async (msgIndex: number) => {
    if (isLoading || !chatId) return;
    
    // Find the last user message before this error
    let lastUserText = '';
    for (let i = msgIndex - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        lastUserText = messages[i].text;
        break;
      }
    }

    if (lastUserText) {
      await processMessage(lastUserText, chatId, messages[msgIndex].id);
    }
  };

  return (
    <div className="flex h-full glass rounded-xl overflow-hidden">
      
      {/* Sidebar - Chat History */}
      <div className="w-64 border-r border-purple-500/20 bg-black/40 flex flex-col shrink-0">
        <div className="p-4 border-b border-purple-500/20">
          <button 
            onClick={createNewChat} 
            className="w-full py-2 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/50 rounded text-xs font-mono text-purple-300 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" /> NEW SESSION
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {chats.length === 0 ? (
            <div className="text-center text-[10px] text-gray-600 font-mono mt-4">NO PAST SESSIONS</div>
          ) : (
            chats.map(c => (
              <button
                key={c.id}
                onClick={() => setChatId(c.id)}
                className={clsx(
                  "w-full text-left px-3 py-3 rounded text-xs font-mono truncate transition-colors flex items-center gap-2",
                  chatId === c.id ? "bg-purple-500/20 text-purple-300 border border-purple-500/30" : "text-gray-500 hover:bg-white/5 hover:text-gray-300 border border-transparent"
                )}
              >
                <MessageSquare className="w-3 h-3 shrink-0" />
                <span className="truncate">{c.title || 'Untitled Session'}</span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Header */}
        <div className="p-4 border-b border-purple-500/20 bg-black/40 flex justify-between items-center shrink-0">
          <div className="text-xs font-bold tracking-widest text-purple-300">NEURAL CHAT INTERFACE</div>
          <div className="flex gap-2 items-center">
            <div className="relative flex items-center">
              <Brain className="w-3 h-3 text-purple-400 absolute left-2 pointer-events-none" />
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="appearance-none bg-black/50 border border-gray-700 hover:border-purple-500/50 text-purple-300 text-[10px] font-mono rounded px-2 py-1 pl-6 pr-6 focus:outline-none focus:border-purple-500 transition-colors cursor-pointer"
              >
                <option value="gemini-3.5-flash">FLASH (STANDARD)</option>
                <option value="gemini-3.1-pro-preview">PRO (REASONING)</option>
                <option value="gemini-3.1-flash-lite">LITE (FAST)</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-purple-400">
                <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
            <button 
              onClick={() => setUseSearch(!useSearch)}
              className={clsx("px-3 py-1 text-[10px] font-mono rounded border transition-colors flex items-center gap-1", useSearch ? "bg-blue-500/20 border-blue-500 text-blue-300" : "border-gray-700 text-gray-500 hover:border-gray-500")}
            >
              <Globe className="w-3 h-3" /> SEARCH GROUNDING
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {!chatId && messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-gray-600 font-mono text-xs text-center">
              SELECT A SESSION OR START A NEW ONE
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-gray-600 font-mono text-xs text-center">
              AWAITING INPUT...<br/>SYSTEM READY.
            </div>
          ) : (
            messages.map((msg, index) => (
              <div key={msg.id} className={clsx("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                <div className={clsx(
                  "max-w-[80%] p-3 rounded-lg font-mono text-sm relative group",
                  msg.role === 'user' 
                    ? "bg-purple-600/20 border border-purple-500/30 text-purple-100" 
                    : msg.isError 
                      ? "bg-red-900/20 border border-red-500/30 text-red-300"
                      : "bg-black/60 border border-gray-800 text-gray-300"
                )}>
                  <div className="text-[9px] text-gray-500 mb-1 tracking-widest flex justify-between items-center">
                    <span>{msg.role === 'user' ? 'USER' : 'AixAria'}</span>
                    {msg.isError && (
                      <button 
                        onClick={() => handleRetry(index)}
                        disabled={isLoading}
                        className="flex items-center gap-1 text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
                      >
                        <RefreshCw className="w-3 h-3" /> RETRY
                      </button>
                    )}
                  </div>
                  <div className="markdown-body prose prose-invert prose-sm max-w-none">
                    {msg.isError && <AlertTriangle className="w-5 h-5 mb-2 text-red-500 animate-pulse" />}
                    <Markdown>{msg.text}</Markdown>
                  </div>
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-black/60 border border-purple-500/30 text-purple-400 p-4 rounded-lg font-mono text-sm flex items-center gap-3 shadow-[0_0_15px_rgba(139,92,246,0.15)] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-500/10 to-transparent animate-pulse"></div>
                <Brain className="w-4 h-4 animate-pulse text-purple-300" />
                <span className="tracking-widest text-xs font-bold">AixAria IS SYNTHESIZING</span>
                <div className="flex gap-1 ml-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full typing-dot"></div>
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full typing-dot"></div>
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full typing-dot"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={sendMessage} className="p-4 border-t border-purple-500/20 bg-black/40 shrink-0">
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="ENTER COMMAND..."
              className="w-full bg-black/50 border border-purple-500/30 rounded-lg py-3 pl-4 pr-12 text-sm font-mono text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 transition-colors"
              disabled={isLoading}
            />
            <button 
              type="submit" 
              disabled={isLoading || !input.trim()}
              className="absolute right-2 p-2 text-purple-400 hover:text-purple-300 disabled:opacity-50 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

