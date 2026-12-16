import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, MessageSquare } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

const getListingPrice = (listing) => {
  if (!listing) return '';
  if (listing.listingType === 'sell') return `₹${listing.sellDetails?.price ?? 0}`;
  if (listing.listingType === 'rent') return `₹${listing.rentDetails?.pricePerDay ?? 0}/day`;
  if (listing.listingType === 'exchange') return 'Exchange';
  if (listing.listingType === 'lend') {
    return listing.lendDetails?.isFree ? 'Free Lend' : `₹${listing.lendDetails?.lendingPrice ?? 0}`;
  }
  return '';
};

const Messages = () => {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [searchParams] = useSearchParams();
  const listingIdParam = searchParams.get('listingId');

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  // Load conversations (and auto-open if listingIdParam is present)
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        if (listingIdParam) {
          const { data } = await api.post('/conversations', { listingId: listingIdParam });
          setActiveConv(data.data.conversation);
        }
        const res = await api.get('/conversations');
        const list = res.data.data.conversations || [];
        setConversations(list);
        if (!listingIdParam && list.length > 0) {
          setActiveConv(list[0]);
        }
      } catch {
        // Ignore
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [listingIdParam]);

  // Load messages for active conversation & join socket room
  useEffect(() => {
    if (!activeConv) return;

    const loadMessages = async () => {
      try {
        const { data } = await api.get(`/conversations/${activeConv._id}/messages`);
        setMessages(data.data.messages || []);
      } catch {
        // Ignore
      }
    };
    loadMessages();

    if (socket) {
      socket.emit('join_conversation', activeConv._id);
    }

    return () => {
      if (socket) {
        socket.emit('leave_conversation', activeConv._id);
      }
    };
  }, [activeConv, socket]);

  // Listen for incoming real-time messages
  useEffect(() => {
    if (!socket) return;

    const handleReceive = (msg) => {
      if (msg.conversation === activeConv?._id) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
      }
    };

    socket.on('receive_message', handleReceive);
    return () => {
      socket.off('receive_message', handleReceive);
    };
  }, [socket, activeConv]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeConv || sending) return;
    setSending(true);
    try {
      const { data } = await api.post(`/conversations/${activeConv._id}/messages`, {
        text: text.trim(),
      });
      const sent = data.data.message;
      setMessages((prev) => (prev.some((m) => m._id === sent._id) ? prev : [...prev, sent]));
      setText('');
    } catch {
      // Ignore
    } finally {
      setSending(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen text="Loading messages..." />;

  if (conversations.length === 0 && !activeConv) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Start a chat from any listing page to connect with the owner."
        />
      </div>
    );
  }

  const otherUser = activeConv?.participants?.find((p) => p._id !== user?._id);
  const isOtherOnline = otherUser && onlineUsers.includes(otherUser._id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid h-[75vh] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-12">
        {/* Conversation List */}
        <div className="overflow-y-auto border-r border-slate-100 md:col-span-4">
          <div className="border-b border-slate-100 px-4 py-3.5">
            <h1 className="text-base font-bold text-slate-900">Messages</h1>
          </div>
          <div className="divide-y divide-slate-100">
            {conversations.map((conv) => {
              const peer = conv.participants?.find((p) => p._id !== user?._id);
              const unread = conv.unreadCounts?.[user?._id] || 0;
              const isSelected = activeConv?._id === conv._id;
              return (
                <button
                  key={conv._id}
                  type="button"
                  onClick={() => setActiveConv(conv)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                    isSelected ? 'bg-primary-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <img
                    src={conv.listing?.images?.[0]?.url || 'https://placehold.co/80x80'}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {peer?.fullName || 'Student'}
                      </p>
                      {unread > 0 && (
                        <span className="rounded-full bg-primary-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          {unread}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs font-medium text-primary-700">
                      {conv.listing?.title}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {conv.lastMessage?.text || 'No messages yet'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Window */}
        <div className="flex flex-col md:col-span-8">
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
                <div className="flex items-center gap-3">
                  <img
                    src={activeConv.listing?.images?.[0]?.url || 'https://placehold.co/80x80'}
                    alt=""
                    className="h-11 w-11 rounded-xl object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-slate-900">
                        {otherUser?.fullName || 'Student'}
                      </h2>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isOtherOnline ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                        title={isOtherOnline ? 'Online' : 'Offline'}
                      />
                    </div>
                    <p className="text-xs text-slate-500">
                      {activeConv.listing?.title} •{' '}
                      <span className="uppercase">{activeConv.listing?.listingType}</span> •{' '}
                      <span className="font-semibold text-primary-600">
                        {getListingPrice(activeConv.listing)}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/50 p-5">
                {messages.map((msg) => {
                  const isMine = msg.sender?._id === user?._id || msg.sender === user?._id;
                  return (
                    <div
                      key={msg._id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                          isMine
                            ? 'bg-primary-600 text-white'
                            : 'border border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="mt-1 text-[10px] text-slate-400">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
              >
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
              Select a conversation to start chatting
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;
