import React, { useEffect, useState } from 'react';
import { Search, UserPlus, MessageCircle, Check, GraduationCap, Briefcase } from 'lucide-react';
import Avatar from '../components/Avatar';
import { apiRequest } from '../utils/api';

export default function NetworkPage({
  currentUser,
  initialQuery = '',
  pendingSentIds,
  onlineUserIds,
  onConnect,
  onViewProfile,
  onOpenChat,
}) {
  const [query, setQuery] = useState(initialQuery);
  const [roleFilter, setRoleFilter] = useState('All');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  async function fetchUsers(qVal = query, rVal = roleFilter) {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q: qVal,
        role: rVal,
        exclude: currentUser.id,
      });
      const data = await apiRequest(`/api/users?${params.toString()}`);
      setUsers(data.users || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers(query, roleFilter);
  }, [query, roleFilter, currentUser.connections]);

  const connectedIds = new Set(currentUser.connections || []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <h2 style={{ margin: '0 0 6px 0', fontSize: 19 }}>Grow Your Professional Network</h2>
        <p style={{ margin: '0 0 14px 0', fontSize: 13, color: 'var(--text-soft)' }}>
          Click <strong>Student</strong> or <strong>Professional</strong>, search by name or skill,
          view profiles, and send a Follow / Connect request.
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <Search
              size={15}
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-soft)' }}
            />
            <input
              className="input"
              style={{ paddingLeft: 36 }}
              placeholder="Search people by name, skill, college, or company..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {['All', 'Student', 'Professional'].map((role) => (
              <button
                key={role}
                className={`btn btn-sm ${roleFilter === role ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setRoleFilter(role)}
              >
                {role === 'Student' && <GraduationCap size={14} />}
                {role === 'Professional' && <Briefcase size={14} />}
                {role}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="card">Searching network...</div>
      ) : users.length === 0 ? (
        <div className="card">No matching profiles found. Try clearing filters or searching another name.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {users.map((person) => {
            const isConnected = connectedIds.has(person.id);
            const isPending = pendingSentIds.includes(person.id);
            const isOnline = onlineUserIds.includes(person.id);

            return (
              <div key={person.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ cursor: 'pointer' }} onClick={() => onViewProfile(person.id)}>
                    <Avatar user={person} size={52} online={isOnline} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{ fontWeight: 700, fontSize: 15, cursor: 'pointer' }}
                      onClick={() => onViewProfile(person.id)}
                    >
                      {person.name}
                    </div>
                    <span className="chip chip-purple" style={{ fontSize: 10.5, marginTop: 2 }}>
                      {person.roleType}
                    </span>
                  </div>
                </div>

                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', minHeight: 36 }}>
                  {person.headline}
                </div>

                <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                  {person.educationStatus || person.location}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {(person.skills || []).slice(0, 3).map((s) => (
                    <span key={s} className="chip" style={{ fontSize: 10.5 }}>
                      {s}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 6 }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => onViewProfile(person.id)}
                  >
                    View Profile
                  </button>
                  {isConnected ? (
                    <button
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => onOpenChat(person.id)}
                    >
                      <MessageCircle size={13} /> Chat
                    </button>
                  ) : (
                    <button
                      className={`btn btn-sm ${isPending ? 'btn-secondary' : 'btn-outline'}`}
                      style={{ flex: 1 }}
                      disabled={isPending}
                      onClick={() => onConnect(person.id)}
                    >
                      {isPending ? <Check size={13} /> : <UserPlus size={13} />}
                      {isPending ? 'Requested' : 'Follow'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
