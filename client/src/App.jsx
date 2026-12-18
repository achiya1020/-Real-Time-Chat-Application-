import React, { useEffect, useState } from 'react';
import AuthPage from './pages/AuthPage';
import Navbar from './components/Navbar';
import NewsWidget from './components/NewsWidget';
import CallModal from './components/CallModal';
import HomeFeedPage from './pages/HomeFeedPage';
import NetworkPage from './pages/NetworkPage';
import PostPage from './pages/PostPage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';
import EditBasicInfoPage from './pages/EditBasicInfoPage';
import AddPositionPage from './pages/AddPositionPage';
import ProfileDetailPage from './pages/ProfileDetailPage';
import MessagesPage from './pages/MessagesPage';
import AiModePage from './pages/AiModePage';
import { apiRequest } from './utils/api';
import { getSocket } from './utils/socket';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('cwe_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activePage, setActivePage] = useState('home');
  const [selectedProfileId, setSelectedProfileId] = useState(null);
  const [chatPeerId, setChatPeerId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [posts, setPosts] = useState([]);
  const [news, setNews] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [pendingSentIds, setPendingSentIds] = useState([]);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [socket, setSocket] = useState(null);
  const [callState, setCallState] = useState(null);

  function saveUser(user) {
    setCurrentUser(user);
    if (user) {
      localStorage.setItem('cwe_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('cwe_user');
    }
  }

  async function refreshAllData(user = currentUser) {
    if (!user) return;
    const [postsRes, newsRes, notifRes, connRes, allUsersRes] = await Promise.all([
      apiRequest('/api/posts'),
      apiRequest(`/api/posts/news?userId=${user.id}`),
      apiRequest(`/api/network/notifications/${user.id}`),
      apiRequest(`/api/network/connections/${user.id}`),
      apiRequest(`/api/users?exclude=${user.id}`),
    ]);

    setPosts(postsRes.posts || []);
    setNews(newsRes.news || []);
    setNotifications(notifRes.notifications || []);
    setPendingSentIds(connRes.pendingSentIds || []);

    const connSet = new Set(user.connections || []);
    setSuggestedUsers((allUsersRes.users || []).filter((u) => !connSet.has(u.id)));
  }

  useEffect(() => {
    if (!currentUser) return undefined;
    refreshAllData(currentUser);

    const sock = getSocket();
    setSocket(sock);
    sock.emit('user:register', currentUser.id);

    const onOnline = (ids) => setOnlineUserIds(ids);
    const onNewPost = (post) =>
      setPosts((prev) => (prev.some((p) => p.id === post.id) ? prev : [post, ...prev]));
    const onUpdatedPost = (post) =>
      setPosts((prev) => prev.map((p) => (p.id === post.id ? post : p)));
    const onNewNotif = (notif) =>
      setNotifications((prev) => (prev.some((n) => n.id === notif.id) ? prev : [notif, ...prev]));
    const onViews = ({ userId, profileViews }) => {
      if (userId === currentUser.id) {
        saveUser({ ...currentUser, profileViews });
      }
    };
    const onConnUpdated = async () => {
      const me = await apiRequest(`/api/auth/me/${currentUser.id}`);
      saveUser(me.user);
      refreshAllData(me.user);
    };
    const onIncomingCall = ({ callerId, callerName, callType }) => {
      setCallState({
        peerId: callerId,
        peerName: callerName,
        callType,
        status: 'incoming',
        isCaller: false,
      });
    };
    const onCallAnswered = ({ accepted }) => {
      if (accepted) {
        setCallState((prev) => (prev ? { ...prev, status: 'active' } : null));
      } else {
        setCallState(null);
      }
    };
    const onCallEnded = () => setCallState(null);

    sock.on('presence:online', onOnline);
    sock.on('post:new', onNewPost);
    sock.on('post:updated', onUpdatedPost);
    sock.on('notification:new', onNewNotif);
    sock.on('profile:views', onViews);
    sock.on('connection:updated', onConnUpdated);
    sock.on('call:incoming', onIncomingCall);
    sock.on('call:answered', onCallAnswered);
    sock.on('call:ended', onCallEnded);

    return () => {
      sock.off('presence:online', onOnline);
      sock.off('post:new', onNewPost);
      sock.off('post:updated', onUpdatedPost);
      sock.off('notification:new', onNewNotif);
      sock.off('profile:views', onViews);
      sock.off('connection:updated', onConnUpdated);
      sock.off('call:incoming', onIncomingCall);
      sock.off('call:answered', onCallAnswered);
      sock.off('call:ended', onCallEnded);
    };
  }, [currentUser?.id]);

  if (!currentUser) {
    return (
      <AuthPage
        onAuthSuccess={(user) => {
          saveUser(user);
          setActivePage('home');
        }}
      />
    );
  }

  async function handleConnect(targetId) {
    const res = await apiRequest('/api/network/connect', {
      method: 'POST',
      body: JSON.stringify({ senderId: currentUser.id, targetId }),
    });
    if (res.status === 'requested' || res.status === 'already_requested') {
      setPendingSentIds((prev) => (prev.includes(targetId) ? prev : [...prev, targetId]));
    }
  }

  async function handleRespondRequest(notificationId, action) {
    const res = await apiRequest('/api/network/respond', {
      method: 'POST',
      body: JSON.stringify({ notificationId, userId: currentUser.id, action }),
    });
    saveUser(res.user);
    refreshAllData(res.user);
  }

  async function handleMarkAllRead() {
    await apiRequest(`/api/network/notifications/${currentUser.id}/read-all`, {
      method: 'POST',
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function handleNavigate(page) {
    if (page === 'profile') {
      setSelectedProfileId(currentUser.id);
    }
    setActivePage(page);
  }

  function handleViewProfile(userId) {
    setSelectedProfileId(userId);
    setActivePage('profile');
  }

  function handleOpenChat(peerId) {
    setChatPeerId(peerId);
    setActivePage('messages');
  }

  function handleStartCall(peer, callType) {
    setCallState({
      peerId: peer.id,
      peerName: peer.name,
      peerAvatar: peer.avatar,
      callType,
      status: 'outgoing',
      isCaller: true,
    });
    socket?.emit('call:offer', {
      callerId: currentUser.id,
      callerName: currentUser.name,
      calleeId: peer.id,
      callType,
    });
  }

  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const myPostsCount = posts.filter((p) => p.authorId === currentUser.id).length;

  const isFullPage = activePage === 'messages';
  const isWidePage = ['network', 'settings', 'edit-basic', 'add-position', 'profile', 'ai', 'notifications'].includes(activePage);

  return (
    <div>
      <Navbar
        currentUser={currentUser}
        postsCount={myPostsCount}
        activePage={activePage}
        onNavigate={handleNavigate}
        unreadNotifs={unreadNotifs}
        searchQuery={searchQuery}
        onSearchSubmit={(val, switchTab = true) => {
          setSearchQuery(val);
          if (switchTab || val.trim()) {
            setActivePage('network');
          }
        }}
        onLogout={() => {
          saveUser(null);
        }}
      />

      <main className={`app-shell ${isFullPage ? 'full-mode' : isWidePage ? 'wide-mode' : ''}`}>
        <section style={{ minWidth: 0 }}>
          {activePage === 'home' && (
            <HomeFeedPage
              currentUser={currentUser}
              posts={posts}
              onPostCreated={(post) =>
                setPosts((prev) => (prev.some((p) => p.id === post.id) ? prev : [post, ...prev]))
              }
              onPostUpdated={(post) =>
                setPosts((prev) => prev.map((p) => (p.id === post.id ? post : p)))
              }
              onViewProfile={handleViewProfile}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'network' && (
            <NetworkPage
              currentUser={currentUser}
              initialQuery={searchQuery}
              pendingSentIds={pendingSentIds}
              onlineUserIds={onlineUserIds}
              onConnect={handleConnect}
              onViewProfile={handleViewProfile}
              onOpenChat={handleOpenChat}
            />
          )}

          {activePage === 'post' && (
            <PostPage
              currentUser={currentUser}
              posts={posts}
              onPostCreated={(post) =>
                setPosts((prev) => (prev.some((p) => p.id === post.id) ? prev : [post, ...prev]))
              }
              onPostUpdated={(post) =>
                setPosts((prev) => prev.map((p) => (p.id === post.id ? post : p)))
              }
              onViewProfile={handleViewProfile}
            />
          )}

          {activePage === 'notifications' && (
            <NotificationsPage
              notifications={notifications}
              onRespondRequest={handleRespondRequest}
              onMarkAllRead={handleMarkAllRead}
              onViewProfile={handleViewProfile}
            />
          )}

          {activePage === 'settings' && (
            <SettingsPage
              currentUser={currentUser}
              onUserUpdated={saveUser}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'edit-basic' && (
            <EditBasicInfoPage
              currentUser={currentUser}
              onUserUpdated={saveUser}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'add-position' && (
            <AddPositionPage
              currentUser={currentUser}
              onUserUpdated={saveUser}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'profile' && (
            <ProfileDetailPage
              profileUserId={selectedProfileId}
              currentUser={currentUser}
              pendingSentIds={pendingSentIds}
              onConnect={handleConnect}
              onOpenChat={handleOpenChat}
              onNavigate={handleNavigate}
              onUserUpdated={saveUser}
            />
          )}

          {activePage === 'messages' && (
            <MessagesPage
              currentUser={currentUser}
              initialPeerId={chatPeerId}
              onlineUserIds={onlineUserIds}
              socket={socket}
              onStartCall={handleStartCall}
              onViewProfile={handleViewProfile}
              onUserUpdated={saveUser}
            />
          )}

          {activePage === 'ai' && <AiModePage currentUser={currentUser} />}
        </section>

        {!isFullPage && !isWidePage && (
          <NewsWidget
            news={news}
            suggestedUsers={suggestedUsers}
            pendingSentIds={pendingSentIds}
            onConnect={handleConnect}
            onViewProfile={handleViewProfile}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <CallModal
        callState={callState}
        currentUser={currentUser}
        socket={socket}
        onAccept={() => {
          socket?.emit('call:answer', {
            callerId: callState.peerId,
            calleeId: currentUser.id,
            accepted: true,
          });
          setCallState((prev) => ({ ...prev, status: 'active' }));
        }}
        onDecline={() => {
          socket?.emit('call:answer', {
            callerId: callState.peerId,
            calleeId: currentUser.id,
            accepted: false,
          });
          setCallState(null);
        }}
        onEnd={() => {
          socket?.emit('call:end', {
            peerId: callState.peerId,
            fromId: currentUser.id,
          });
          setCallState(null);
        }}
      />
    </div>
  );
}
