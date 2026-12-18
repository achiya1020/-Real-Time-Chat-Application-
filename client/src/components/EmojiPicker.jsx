import React, { useState } from 'react';
import { Search } from 'lucide-react';

export const EMOJI_CATEGORIES = [
  {
    id: 'smileys',
    icon: '😀',
    label: 'Smileys',
    emojis: [
      { e: '😀', k: 'grin happy' }, { e: '😃', k: 'smile happy' }, { e: '😄', k: 'laugh happy' },
      { e: '😁', k: 'grinning' }, { e: '😆', k: 'laughing haha' }, { e: '😅', k: 'sweat laugh' },
      { e: '🤣', k: 'rofl lol' }, { e: '😂', k: 'tears joy lol' }, { e: '🙂', k: 'slight smile' },
      { e: '🙃', k: 'upside down' }, { e: '😉', k: 'wink' }, { e: '😊', k: 'blush smile' },
      { e: '😇', k: 'angel' }, { e: '🥰', k: 'love hearts' }, { e: '😍', k: 'heart eyes' },
      { e: '🤩', k: 'star struck wow' }, { e: '😘', k: 'kiss' }, { e: '😗', k: 'kiss' },
      { e: '☺️', k: 'relaxed' }, { e: '😚', k: 'kiss' }, { e: '😙', k: 'kiss' },
      { e: '🥲', k: 'happy tear' }, { e: '😋', k: 'yum' }, { e: '😛', k: 'tongue' },
      { e: '😜', k: 'wink tongue' }, { e: '🤪', k: 'zany crazy' }, { e: '😝', k: 'tongue' },
      { e: '🤑', k: 'money rich' }, { e: '🤗', k: 'hug' }, { e: '🤭', k: 'giggle' },
      { e: '🤫', k: 'shh quiet' }, { e: '🤔', k: 'think hmm' }, { e: '🫡', k: 'salute' },
      { e: '🤐', k: 'zipper' }, { e: '🤨', k: 'raised eyebrow' }, { e: '😐', k: 'neutral' },
      { e: '😑', k: 'expressionless' }, { e: '😶', k: 'no mouth' }, { e: '😏', k: 'smirk' },
      { e: '😒', k: 'unamused' }, { e: '🙄', k: 'eye roll' }, { e: '😬', k: 'grimace' },
      { e: '😌', k: 'relieved' }, { e: '😔', k: 'pensive sad' }, { e: '😪', k: 'sleepy' },
      { e: '😴', k: 'sleeping zzz' }, { e: '😷', k: 'mask sick' }, { e: '🤒', k: 'sick' },
      { e: '🤯', k: 'mind blown' }, { e: '😎', k: 'cool sunglasses' }, { e: '🤓', k: 'nerd glasses' },
      { e: '🧐', k: 'monocle' }, { e: '😕', k: 'confused' }, { e: '😟', k: 'worried' },
      { e: '😮', k: 'surprised' }, { e: '😯', k: 'hushed' }, { e: '😲', k: 'astonished' },
      { e: '😳', k: 'flushed' }, { e: '🥺', k: 'pleading' }, { e: '🥹', k: 'holding tears' },
      { e: '😭', k: 'crying sob' }, { e: '😤', k: 'triumph' }, { e: '😠', k: 'angry' },
      { e: '😡', k: 'rage' }, { e: '🥳', k: 'party celebrate' }, { e: '🫠', k: 'melting' },
    ],
  },
  {
    id: 'gestures',
    icon: '👋',
    label: 'People',
    emojis: [
      { e: '👋', k: 'wave hello hi' }, { e: '🤚', k: 'hand' }, { e: '🖐️', k: 'hand five' },
      { e: '✋', k: 'stop hand' }, { e: '🖖', k: 'vulcan' }, { e: '👌', k: 'ok perfect' },
      { e: '🤌', k: 'pinched' }, { e: '✌️', k: 'peace victory' }, { e: '🤞', k: 'fingers crossed luck' },
      { e: '🫰', k: 'snap heart' }, { e: '🤟', k: 'love you' }, { e: '🤘', k: 'rock' },
      { e: '🤙', k: 'call me' }, { e: '👈', k: 'left' }, { e: '👉', k: 'right' },
      { e: '👆', k: 'up' }, { e: '👇', k: 'down' }, { e: '👍', k: 'thumbs up like yes' },
      { e: '👎', k: 'thumbs down' }, { e: '✊', k: 'fist' }, { e: '👊', k: 'punch' },
      { e: '👏', k: 'clap applause' }, { e: '🙌', k: 'celebrate hands' }, { e: '🫶', k: 'heart hands' },
      { e: '👐', k: 'open hands' }, { e: '🤝', k: 'handshake deal connect' }, { e: '🙏', k: 'pray thanks please' },
      { e: '💪', k: 'strong muscle' }, { e: '✍️', k: 'write' }, { e: '👀', k: 'eyes look' },
      { e: '🧠', k: 'brain smart' }, { e: '👩‍💻', k: 'developer coder woman' }, { e: '👨‍💻', k: 'developer coder man' },
      { e: '🧑‍🎓', k: 'student graduate' }, { e: '👩‍🏫', k: 'teacher mentor' }, { e: '🧑‍💼', k: 'office worker' },
    ],
  },
  {
    id: 'hearts',
    icon: '❤️',
    label: 'Hearts',
    emojis: [
      { e: '❤️', k: 'red heart love' }, { e: '🧡', k: 'orange heart' }, { e: '💛', k: 'yellow heart' },
      { e: '💚', k: 'green heart' }, { e: '💙', k: 'blue heart' }, { e: '💜', k: 'purple heart' },
      { e: '🖤', k: 'black heart' }, { e: '🤍', k: 'white heart' }, { e: '🤎', k: 'brown heart' },
      { e: '💖', k: 'sparkling heart' }, { e: '💗', k: 'growing heart' }, { e: '💓', k: 'beating heart' },
      { e: '💞', k: 'revolving hearts' }, { e: '💕', k: 'two hearts' }, { e: '💘', k: 'cupid heart' },
      { e: '💝', k: 'gift heart' }, { e: '💔', k: 'broken heart' }, { e: '❤️‍🔥', k: 'fire heart' },
      { e: '💯', k: '100 hundred perfect' }, { e: '✨', k: 'sparkles magic' }, { e: '🌟', k: 'star glow' },
      { e: '⭐', k: 'star' }, { e: '🔥', k: 'fire lit hot' }, { e: '⚡', k: 'lightning fast' },
      { e: '💥', k: 'boom' }, { e: '💫', k: 'dizzy star' }, { e: '🎉', k: 'party tada' },
      { e: '🎊', k: 'confetti' }, { e: '🏆', k: 'trophy win award' }, { e: '🥇', k: 'first gold medal' },
    ],
  },
  {
    id: 'tech',
    icon: '💻',
    label: 'Work & Tech',
    emojis: [
      { e: '💻', k: 'laptop computer code' }, { e: '🖥️', k: 'desktop monitor' }, { e: '📱', k: 'phone mobile' },
      { e: '⌨️', k: 'keyboard' }, { e: '🖱️', k: 'mouse' }, { e: '🤖', k: 'robot ai' },
      { e: '🚀', k: 'rocket launch startup' }, { e: '💡', k: 'idea bulb' }, { e: '📚', k: 'books study' },
      { e: '📖', k: 'book read' }, { e: '📝', k: 'note memo write' }, { e: '📄', k: 'document resume file' },
      { e: '📁', k: 'folder' }, { e: '📊', k: 'chart analytics' }, { e: '📈', k: 'growth graph' },
      { e: '💼', k: 'briefcase job work' }, { e: '🎓', k: 'graduation cap student' }, { e: '🏫', k: 'school college' },
      { e: '🏢', k: 'office building' }, { e: '🌐', k: 'globe web internet' }, { e: '🔗', k: 'link connect' },
      { e: '🔒', k: 'lock security privacy' }, { e: '🔑', k: 'key password' }, { e: '🛡️', k: 'shield protect' },
      { e: '⚙️', k: 'settings gear' }, { e: '🔧', k: 'wrench tool' }, { e: '📡', k: 'signal broadcast' },
      { e: '📞', k: 'phone call' }, { e: '🎥', k: 'video camera' }, { e: '🎙️', k: 'mic voice' },
      { e: '📌', k: 'pin' }, { e: '✅', k: 'check done yes' }, { e: '❌', k: 'cross no' },
      { e: '❗', k: 'exclamation alert' }, { e: '❓', k: 'question' }, { e: '📢', k: 'megaphone announce' },
    ],
  },
  {
    id: 'nature',
    icon: '🌿',
    label: 'Food & Nature',
    emojis: [
      { e: '☕', k: 'coffee tea' }, { e: '🍵', k: 'tea matcha' }, { e: '🍕', k: 'pizza' },
      { e: '🍔', k: 'burger' }, { e: '🍟', k: 'fries' }, { e: '🍩', k: 'donut' },
      { e: '🍰', k: 'cake birthday' }, { e: '🍫', k: 'chocolate' }, { e: '🍎', k: 'apple' },
      { e: '🍓', k: 'strawberry' }, { e: '🌞', k: 'sun morning' }, { e: '🌙', k: 'moon night' },
      { e: '🌈', k: 'rainbow' }, { e: '🌸', k: 'flower blossom' }, { e: '🌹', k: 'rose' },
      { e: '🌻', k: 'sunflower' }, { e: '🌿', k: 'leaf plant' }, { e: '🌴', k: 'palm tree' },
      { e: '🐶', k: 'dog' }, { e: '🐱', k: 'cat' }, { e: '🦋', k: 'butterfly' },
      { e: '🕊️', k: 'dove peace' }, { e: '🌊', k: 'ocean wave' }, { e: '⛰️', k: 'mountain' },
    ],
  },
  {
    id: 'travel',
    icon: '✈️',
    label: 'Travel & Flags',
    emojis: [
      { e: '✈️', k: 'plane travel' }, { e: '🚗', k: 'car' }, { e: '🚆', k: 'train metro' },
      { e: '🏠', k: 'home house' }, { e: '🌍', k: 'earth' }, { e: '🗺️', k: 'map' },
      { e: '⏰', k: 'alarm clock time' }, { e: '📅', k: 'calendar date' }, { e: '🎵', k: 'music note' },
      { e: '🎧', k: 'headphones' }, { e: '🎮', k: 'game' }, { e: '📸', k: 'camera photo' },
      { e: '🇮🇳', k: 'india flag' }, { e: '🇺🇸', k: 'usa flag' }, { e: '🇬🇧', k: 'uk flag' },
      { e: '🇯🇵', k: 'japan flag' }, { e: '🇩🇪', k: 'germany flag' }, { e: '🇸🇬', k: 'singapore flag' },
    ],
  },
];

export default function EmojiPicker({ onSelect, style = {} }) {
  const [activeCat, setActiveCat] = useState('smileys');
  const [search, setSearch] = useState('');

  const allEmojis = EMOJI_CATEGORIES.flatMap((c) => c.emojis);
  const currentCat = EMOJI_CATEGORIES.find((c) => c.id === activeCat) || EMOJI_CATEGORIES[0];

  const displayList = search.trim()
    ? allEmojis.filter((item) => item.k.toLowerCase().includes(search.trim().toLowerCase()))
    : currentCat.emojis;

  return (
    <div className="phone-emoji-picker" style={style}>
      {/* Search bar like phone keyboard */}
      <div style={{ padding: '8px 10px', borderBottom: '1px solid #e2e8f0' }}>
        <div style={{ position: 'relative' }}>
          <Search
            size={13}
            style={{
              position: 'absolute',
              left: 9,
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#64748b',
            }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search emojis (happy, love, work...)"
            style={{
              width: '100%',
              padding: '6px 10px 6px 28px',
              borderRadius: 999,
              border: '1px solid #cbd5e1',
              fontSize: 12,
              outline: 'none',
              background: '#f8fafc',
              color: '#0f172a',
            }}
          />
        </div>
      </div>

      {/* Category tabs */}
      {!search.trim() && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            borderBottom: '1px solid #e2e8f0',
            background: '#f8fafc',
            padding: '4px 6px',
            gap: 2,
          }}
        >
          {EMOJI_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              title={cat.label}
              onClick={() => setActiveCat(cat.id)}
              style={{
                border: 'none',
                borderRadius: 8,
                padding: '5px 0',
                fontSize: 16,
                background: activeCat === cat.id ? '#dbeafe' : 'transparent',
              }}
            >
              {cat.icon}
            </button>
          ))}
        </div>
      )}

      {/* Label */}
      <div style={{ padding: '5px 10px 2px', fontSize: 11, fontWeight: 700, color: '#64748b' }}>
        {search.trim() ? `Results (${displayList.length})` : currentCat.label}
      </div>

      {/* Scrollable emoji grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(8, 1fr)',
          gap: 2,
          padding: '4px 8px 10px',
          maxHeight: 205,
          overflowY: 'auto',
        }}
      >
        {displayList.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 18, fontSize: 12, color: '#64748b' }}>
            No matching emoji
          </div>
        ) : (
          displayList.map((item, idx) => (
            <button
              key={`${item.e}-${idx}`}
              type="button"
              className="emoji-btn"
              onClick={() => onSelect(item.e)}
              title={item.k}
            >
              {item.e}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
