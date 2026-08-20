/**
 * SHOW! Card Game - Core Game Logic & UI Controller
 * Robust & Bulletproof 3-8 Player Card Passing & Reaction Game Engine
 */

// Safety Fallbacks for Sound and Network Engines
if (!window.soundEngine) {
    window.soundEngine = {
        playTone() {},
        playCardDeal() {},
        playCardPass() {},
        playCardSelect() {},
        playMatchComplete() {},
        playShowSiren() {},
        playBuzzer() {},
        playRoundWin() {},
        playGrandChampion() {},
        toggleMute() { return false; }
    };
}

if (!window.networkEngine) {
    window.networkEngine = {
        on() {},
        emit() {},
        createRoom(a, b, cb) { if (cb) cb('SHOW1'); },
        joinRoom(a, b, cb) { if (cb) cb(a); },
        sendToHost() {},
        sendToClient() {},
        broadcast() {},
        disconnect() {}
    };
}

// Expanded Card Themes (Guaranteed 8 unique items per theme)
const THEMES = {
    royal: {
        id: 'royal',
        name: 'Royal Court',
        icon: '👑',
        cards: [
            { id: 'k', name: 'King', symbol: '👑', color: '#f59e0b', bgGradient: 'linear-gradient(135deg, #78350f, #d97706)', rankText: 'K' },
            { id: 'q', name: 'Queen', symbol: '👸', color: '#ec4899', bgGradient: 'linear-gradient(135deg, #831843, #db2777)', rankText: 'Q' },
            { id: 'j', name: 'Jack', symbol: '🃏', color: '#06b6d4', bgGradient: 'linear-gradient(135deg, #164e63, #0891b2)', rankText: 'J' },
            { id: 'a', name: 'Ace', symbol: '🌟', color: '#eab308', bgGradient: 'linear-gradient(135deg, #713f12, #ca8a04)', rankText: 'A' },
            { id: 'knight', name: 'Knight', symbol: '⚔️', color: '#a855f7', bgGradient: 'linear-gradient(135deg, #581c87, #9333ea)', rankText: '⚔️' },
            { id: 'bishop', name: 'Bishop', symbol: '⛪', color: '#10b981', bgGradient: 'linear-gradient(135deg, #064e3b, #059669)', rankText: '⛪' },
            { id: 'castle', name: 'Castle', symbol: '🏰', color: '#94a3b8', bgGradient: 'linear-gradient(135deg, #1e293b, #475569)', rankText: '🏰' },
            { id: 'prince', name: 'Prince', symbol: '🤴', color: '#f43f5e', bgGradient: 'linear-gradient(135deg, #881337, #e11d48)', rankText: '🤴' }
        ]
    },
    safari: {
        id: 'safari',
        name: 'Wild Safari',
        icon: '🦁',
        cards: [
            { id: 'lion', name: 'Lion', symbol: '🦁', color: '#f97316', bgGradient: 'linear-gradient(135deg, #7c2d12, #ea580c)', rankText: '🦁' },
            { id: 'panda', name: 'Panda', symbol: '🐼', color: '#10b981', bgGradient: 'linear-gradient(135deg, #064e3b, #059669)', rankText: '🐼' },
            { id: 'fox', name: 'Fox', symbol: '🦊', color: '#e11d48', bgGradient: 'linear-gradient(135deg, #881337, #e11d48)', rankText: '🦊' },
            { id: 'eagle', name: 'Eagle', symbol: '🦅', color: '#6366f1', bgGradient: 'linear-gradient(135deg, #312e81, #4f46e5)', rankText: '🦅' },
            { id: 'tiger', name: 'Tiger', symbol: '🐯', color: '#d97706', bgGradient: 'linear-gradient(135deg, #78350f, #d97706)', rankText: '🐯' },
            { id: 'elephant', name: 'Elephant', symbol: '🐘', color: '#64748b', bgGradient: 'linear-gradient(135deg, #334155, #64748b)', rankText: '🐘' },
            { id: 'monkey', name: 'Monkey', symbol: '🐵', color: '#854d0e', bgGradient: 'linear-gradient(135deg, #451a03, #854d0e)', rankText: '🐵' },
            { id: 'wolf', name: 'Wolf', symbol: '🐺', color: '#0284c7', bgGradient: 'linear-gradient(135deg, #0c4a6e, #0284c7)', rankText: '🐺' }
        ]
    },
    fruits: {
        id: 'fruits',
        name: 'Juicy Fruits',
        icon: '🍎',
        cards: [
            { id: 'apple', name: 'Apple', symbol: '🍎', color: '#ef4444', bgGradient: 'linear-gradient(135deg, #7f1d1d, #dc2626)', rankText: '🍎' },
            { id: 'banana', name: 'Banana', symbol: '🍌', color: '#eab308', bgGradient: 'linear-gradient(135deg, #713f12, #ca8a04)', rankText: '🍌' },
            { id: 'grape', name: 'Grape', symbol: '🍇', color: '#a855f7', bgGradient: 'linear-gradient(135deg, #581c87, #9333ea)', rankText: '🍇' },
            { id: 'berry', name: 'Strawberry', symbol: '🍓', color: '#f43f5e', bgGradient: 'linear-gradient(135deg, #881337, #e11d48)', rankText: '🍓' },
            { id: 'melon', name: 'Watermelon', symbol: '🍉', color: '#10b981', bgGradient: 'linear-gradient(135deg, #064e3b, #059669)', rankText: '🍉' },
            { id: 'pineapple', name: 'Pineapple', symbol: '🍍', color: '#f59e0b', bgGradient: 'linear-gradient(135deg, #78350f, #d97706)', rankText: '🍍' },
            { id: 'orange', name: 'Orange', symbol: '🍊', color: '#f97316', bgGradient: 'linear-gradient(135deg, #7c2d12, #ea580c)', rankText: '🍊' },
            { id: 'cherry', name: 'Cherry', symbol: '🍒', color: '#e11d48', bgGradient: 'linear-gradient(135deg, #881337, #be123c)', rankText: '🍒' }
        ]
    },
    heroes: {
        id: 'heroes',
        name: 'Superheroes',
        icon: '⚡',
        cards: [
            { id: 'thunder', name: 'Thunder', symbol: '⚡', color: '#38bdf8', bgGradient: 'linear-gradient(135deg, #0c4a6e, #0284c7)', rankText: '⚡' },
            { id: 'flame', name: 'Flame', symbol: '🔥', color: '#f97316', bgGradient: 'linear-gradient(135deg, #7c2d12, #ea580c)', rankText: '🔥' },
            { id: 'shadow', name: 'Shadow', symbol: '🕶️', color: '#94a3b8', bgGradient: 'linear-gradient(135deg, #1e293b, #475569)', rankText: '🕶️' },
            { id: 'cosmic', name: 'Cosmic', symbol: '🪐', color: '#d946ef', bgGradient: 'linear-gradient(135deg, #701a75, #c026d3)', rankText: '🪐' },
            { id: 'frost', name: 'Frost', symbol: '❄️', color: '#67e8f9', bgGradient: 'linear-gradient(135deg, #155e75, #0891b2)', rankText: '❄️' },
            { id: 'mystic', name: 'Mystic', symbol: '🔮', color: '#c084fc', bgGradient: 'linear-gradient(135deg, #6b21a8, #9333ea)', rankText: '🔮' },
            { id: 'wind', name: 'Wind', symbol: '🌪️', color: '#a1a1aa', bgGradient: 'linear-gradient(135deg, #3f3f46, #71717a)', rankText: '🌪️' },
            { id: 'titan', name: 'Titan', symbol: '🛡️', color: '#facc15', bgGradient: 'linear-gradient(135deg, #854d0e, #ca8a04)', rankText: '🛡️' }
        ]
    }
};

const BOT_NAMES = [
    { name: 'Alex Bot', avatar: '🤖' },
    { name: 'Sam Bot', avatar: '🦊' },
    { name: 'Jordan Bot', avatar: '🤠' },
    { name: 'Casey Bot', avatar: '🐱' },
    { name: 'Riley Bot', avatar: '🥷' },
    { name: 'Morgan Bot', avatar: '👾' },
    { name: 'Taylor Bot', avatar: '🧙‍♂️' }
];

const AVATARS = ['😎', '🤠', '🦊', '🐱', '🤖', '👾', '🚀', '🧙‍♂️', '🥷', '🦄', '👑', '🔥'];

class ShowGame {
    constructor() {
        this.currentScreen = 'home';
        this.isSinglePlayer = true;
        this.isHost = true;
        this.mySeatIndex = 0;
        
        this.settings = {
            playerCount: 4,
            totalRounds: 5,
            theme: 'royal',
            points: [1000, 750, 500, 250, 150, 100, 50, 25],
            aiDifficulty: 'normal'
        };

        this.currentRound = 1;
        this.gameState = 'IDLE';

        this.players = [];
        this.selectedCardIndex = null;
        this.showTriggered = false;
        this.showPending = false;
        this.showTriggeredBySeat = null;
        this.showStartTime = 0;
        this.submitOrder = [];
        this.reactionInterval = null;
        this.aiReactionTimers = [];
        this.aiPassTimers = [];

        this.initDOM();
        this.initEventListeners();
        this.initNetworkListeners();
        this.checkURLParams();
        this.renderPointsInputs();
    }

    initDOM() {
        this.screens = {
            home: document.getElementById('screen-home'),
            createRoom: document.getElementById('screen-create-room'),
            joinRoom: document.getElementById('screen-join-room'),
            lobby: document.getElementById('screen-lobby'),
            gameTable: document.getElementById('screen-game-table'),
            roundResult: document.getElementById('modal-round-result'),
            gamePodium: document.getElementById('modal-game-podium'),
            rules: document.getElementById('modal-rules')
        };
    }

    setScreen(screenName) {
        this.currentScreen = screenName;
        Object.values(this.screens).forEach(s => {
            if (s) {
                if (s.classList.contains('modal-overlay')) {
                    s.classList.remove('active');
                } else {
                    s.classList.remove('active-screen');
                    s.style.display = 'none';
                }
            }
        });

        const target = this.screens[screenName];
        if (target) {
            if (target.classList.contains('modal-overlay')) {
                target.classList.add('active');
            } else {
                target.classList.add('active-screen');
                target.style.display = 'flex';
            }
        }
    }

    initEventListeners() {
        const soundBtn = document.getElementById('btn-sound-toggle');
        if (soundBtn) {
            soundBtn.addEventListener('click', () => {
                const isMuted = window.soundEngine.toggleMute();
                soundBtn.innerHTML = isMuted ? '🔇' : '🔊';
                soundBtn.title = isMuted ? 'Unmute Sound' : 'Mute Sound';
            });
        }

        document.querySelectorAll('.btn-open-rules').forEach(btn => {
            btn.addEventListener('click', () => {
                this.screens.rules.classList.add('active');
                window.soundEngine.playCardSelect();
            });
        });
        document.getElementById('btn-close-rules')?.addEventListener('click', () => {
            this.screens.rules.classList.remove('active');
        });

        document.getElementById('btn-single-player')?.addEventListener('click', () => {
            this.startSinglePlayerSetup();
        });

        document.getElementById('btn-create-multiplayer')?.addEventListener('click', () => {
            this.setScreen('createRoom');
            this.renderPointsInputs();
            window.soundEngine.playCardSelect();
        });

        document.getElementById('btn-join-multiplayer')?.addEventListener('click', () => {
            this.setScreen('joinRoom');
            window.soundEngine.playCardSelect();
        });

        document.getElementById('input-player-count')?.addEventListener('input', (e) => {
            const count = parseInt(e.target.value) || 4;
            const label = document.getElementById('total-cards-label');
            if (label) label.innerText = `${count * 4} Cards (${count} sets of 4)`;
            this.renderPointsInputs();
        });

        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.applyScoringPreset(btn.dataset.preset);
            });
        });

        document.getElementById('btn-confirm-create-room')?.addEventListener('click', () => {
            this.handleCreateRoom();
        });

        document.getElementById('btn-confirm-join-room')?.addEventListener('click', () => {
            this.handleJoinRoom();
        });

        document.querySelectorAll('.btn-back-home').forEach(btn => {
            btn.addEventListener('click', () => {
                this.clearAITimers();
                window.networkEngine.disconnect();
                this.setScreen('home');
            });
        });

        document.getElementById('btn-copy-code')?.addEventListener('click', () => {
            const code = document.getElementById('lobby-room-code')?.innerText;
            if (code) {
                navigator.clipboard.writeText(code);
                this.showToast("Room code copied: " + code);
            }
        });

        document.getElementById('btn-copy-link')?.addEventListener('click', () => {
            const code = document.getElementById('lobby-room-code')?.innerText;
            if (code) {
                const url = `${window.location.origin}${window.location.pathname}?room=${code}`;
                navigator.clipboard.writeText(url);
                this.showToast("Invite link copied to clipboard!");
            }
        });

        document.getElementById('btn-lobby-start-game')?.addEventListener('click', () => {
            this.startMatchFromLobby();
        });

        document.getElementById('btn-pass-card')?.addEventListener('click', () => {
            this.handleHumanPassCard();
        });

        document.getElementById('btn-game-submit')?.addEventListener('click', () => {
            this.handleHumanSubmit(false);
        });

        document.getElementById('btn-panic-submit')?.addEventListener('click', () => {
            this.handleHumanSubmit(true);
        });

        document.getElementById('btn-next-round')?.addEventListener('click', () => {
            this.handleNextRound();
        });

        document.getElementById('btn-new-tournament')?.addEventListener('click', () => {
            this.screens.gamePodium.classList.remove('active');
            this.setScreen('home');
        });

        this.setupAvatarPickers();
    }

    renderPointsInputs() {
        const count = parseInt(document.getElementById('input-player-count')?.value || '4');
        const container = document.getElementById('points-inputs-grid');
        if (!container) return;

        container.innerHTML = '';
        const defaultBase = [1000, 750, 500, 250, 150, 100, 50, 25];
        const medals = ['🥇 1st Place (Matched 4/4)', '🥈 2nd Place (Fastest)', '🥉 3rd Place', '4th Place', '5th Place', '6th Place', '7th Place', '8th Place'];
        const cardStyles = ['gold', 'silver', 'bronze', 'iron', 'iron', 'iron', 'iron', 'iron'];

        for (let i = 0; i < count; i++) {
            const card = document.createElement('div');
            card.className = `point-input-card ${cardStyles[i] || 'iron'}`;
            card.innerHTML = `
                <span class="point-badge">${medals[i] || `${i + 1}th Place`}</span>
                <div class="point-val-wrap">
                    <input type="number" class="input-point-rank" data-rank="${i}" value="${this.settings.points[i] !== undefined ? this.settings.points[i] : (defaultBase[i] || 0)}">
                    <span>pts</span>
                </div>
            `;
            container.appendChild(card);
        }
    }

    applyScoringPreset(presetName) {
        const inputs = document.querySelectorAll('.input-point-rank');

        if (presetName === 'classic') {
            const base = [1000, 750, 500, 250, 150, 100, 50, 25];
            inputs.forEach((inp, idx) => inp.value = base[idx] || 0);
        } else if (presetName === 'simple') {
            const base = [100, 75, 50, 25, 15, 10, 5, 0];
            inputs.forEach((inp, idx) => inp.value = base[idx] || 0);
        } else if (presetName === 'highstakes') {
            const base = [1000, 400, 150, 0, 0, 0, 0, 0];
            inputs.forEach((inp, idx) => inp.value = base[idx] || 0);
        }
    }

    setupAvatarPickers() {
        ['host-avatar-picker', 'join-avatar-picker'].forEach(id => {
            const container = document.getElementById(id);
            if (!container) return;
            container.innerHTML = '';
            AVATARS.forEach((av, idx) => {
                const span = document.createElement('span');
                span.className = `avatar-option ${idx === 0 ? 'selected' : ''}`;
                span.innerText = av;
                span.addEventListener('click', () => {
                    container.querySelectorAll('.avatar-option').forEach(s => s.classList.remove('selected'));
                    span.classList.add('selected');
                });
                container.appendChild(span);
            });
        });
    }

    getSelectedAvatar(pickerId) {
        const container = document.getElementById(pickerId);
        const sel = container?.querySelector('.avatar-option.selected');
        return sel ? sel.innerText : '😎';
    }

    checkURLParams() {
        const params = new URLSearchParams(window.location.search);
        const roomCode = params.get('room');
        if (roomCode) {
            this.setScreen('joinRoom');
            const input = document.getElementById('input-join-code');
            if (input) input.value = roomCode.toUpperCase();
        }
    }

    showToast(message) {
        let toast = document.getElementById('game-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'game-toast';
            document.body.appendChild(toast);
        }
        toast.innerText = message;
        toast.className = 'toast show';
        setTimeout(() => {
            toast.className = 'toast';
        }, 2500);
    }

    // ================= SINGLE PLAYER SETUP =================
    startSinglePlayerSetup() {
        this.isSinglePlayer = true;
        this.isHost = true;
        this.mySeatIndex = 0;

        const pCount = parseInt(document.getElementById('select-sp-players')?.value || '4');
        const rounds = parseInt(document.getElementById('input-rounds')?.value || '5');
        const theme = document.getElementById('select-theme')?.value || 'royal';

        const pointInputs = document.querySelectorAll('.input-point-rank');
        let pointsArr = [];
        if (pointInputs && pointInputs.length >= pCount) {
            pointInputs.forEach(inp => pointsArr.push(parseInt(inp.value) || 0));
        } else {
            pointsArr = [1000, 750, 500, 250, 150, 100, 50, 25].slice(0, pCount);
        }

        this.settings = {
            playerCount: pCount,
            totalRounds: rounds,
            theme: theme,
            points: pointsArr,
            aiDifficulty: 'normal'
        };

        const hostName = document.getElementById('input-host-name')?.value.trim() || 'You';
        const hostAvatar = this.getSelectedAvatar('host-avatar-picker');

        this.players = [
            { id: 'p0', seat: 0, name: `${hostName} (You)`, avatar: hostAvatar, isAI: false, peerId: null, hand: [], score: 0, roundScore: 0, pendingCard: null, pendingCardIndex: null, hasSubmitted: false, reactionTime: null, rank: null }
        ];

        for (let i = 1; i < pCount; i++) {
            const botMeta = BOT_NAMES[(i - 1) % BOT_NAMES.length];
            this.players.push({
                id: `bot_${i}`,
                seat: i,
                name: botMeta.name,
                avatar: botMeta.avatar,
                isAI: true,
                peerId: null,
                hand: [],
                score: 0,
                roundScore: 0,
                pendingCard: null,
                pendingCardIndex: null,
                hasSubmitted: false,
                reactionTime: null,
                rank: null
            });
        }

        this.currentRound = 1;
        this.setScreen('gameTable');
        this.startRound();
    }

    // ================= MULTIPLAYER SETUP =================
    handleCreateRoom() {
        const hostName = document.getElementById('input-host-name')?.value.trim() || 'Host';
        const hostAvatar = this.getSelectedAvatar('host-avatar-picker');
        const pCount = parseInt(document.getElementById('input-player-count')?.value || '4');
        const rounds = parseInt(document.getElementById('input-rounds')?.value || '5');
        const theme = document.getElementById('select-theme')?.value || 'royal';

        const pointInputs = document.querySelectorAll('.input-point-rank');
        let pointsArr = [];
        pointInputs.forEach(inp => pointsArr.push(parseInt(inp.value) || 0));

        this.settings = {
            playerCount: pCount,
            totalRounds: rounds,
            theme: theme,
            points: pointsArr,
            aiDifficulty: 'normal'
        };

        this.isSinglePlayer = false;
        this.isHost = true;
        this.mySeatIndex = 0;

        const hostPlayerData = { name: hostName, avatar: hostAvatar };

        this.players = [
            { id: 'p0', seat: 0, name: hostName, avatar: hostAvatar, isAI: false, peerId: null, hand: [], score: 0, roundScore: 0, pendingCard: null, pendingCardIndex: null, hasSubmitted: false, reactionTime: null, rank: null }
        ];

        for (let i = 1; i < pCount; i++) {
            const botMeta = BOT_NAMES[(i - 1) % BOT_NAMES.length];
            this.players.push({
                id: `p${i}`,
                seat: i,
                name: botMeta.name,
                avatar: botMeta.avatar,
                isAI: true,
                peerId: null,
                hand: [],
                score: 0,
                roundScore: 0,
                pendingCard: null,
                pendingCardIndex: null,
                hasSubmitted: false,
                reactionTime: null,
                rank: null
            });
        }

        window.networkEngine.createRoom(null, hostPlayerData, (roomCode) => {
            document.getElementById('lobby-room-code').innerText = roomCode;
            document.getElementById('lobby-rules-summary').innerText = 
                `${pCount} Players (${pCount * 4} Cards) • ${rounds} Rounds • 1st: ${pointsArr[0]}pts • Theme: ${THEMES[theme].name}`;
            
            this.updateLobbyUI();
            this.setScreen('lobby');
            this.showToast(`Room created! Code: ${roomCode}`);
        }, (err) => {
            alert("Error creating room. Please check your internet connection.");
        });
    }

    handleJoinRoom() {
        const joinCode = document.getElementById('input-join-code')?.value.trim();
        const playerName = document.getElementById('input-join-name')?.value.trim() || 'Player';
        const playerAvatar = this.getSelectedAvatar('join-avatar-picker');

        if (!joinCode || joinCode.length < 4) {
            alert("Please enter a valid Room Code");
            return;
        }

        this.isSinglePlayer = false;
        this.isHost = false;

        const playerData = { name: playerName, avatar: playerAvatar };

        window.networkEngine.joinRoom(joinCode, playerData, (code) => {
            document.getElementById('lobby-room-code').innerText = code;
            this.setScreen('lobby');
            document.getElementById('btn-lobby-start-game').style.display = 'none';
            document.getElementById('lobby-waiting-notice').innerText = "Waiting for host to start the game...";
        }, (err) => {
            alert("Could not connect to room. Please verify the room code.");
        });
    }

    initNetworkListeners() {
        const net = window.networkEngine;
        if (!net || typeof net.on !== 'function') return;

        net.on('client_join_request', (data) => {
            if (!this.isHost) return;

            let assignedSeat = -1;
            for (let i = 1; i < this.players.length; i++) {
                if (this.players[i].isAI) {
                    assignedSeat = i;
                    break;
                }
            }

            if (assignedSeat !== -1) {
                this.players[assignedSeat] = {
                    id: data.peerId,
                    seat: assignedSeat,
                    name: data.playerData.name,
                    avatar: data.playerData.avatar,
                    isAI: false,
                    peerId: data.peerId,
                    hand: [],
                    score: 0,
                    roundScore: 0,
                    pendingCard: null,
                    pendingCardIndex: null,
                    hasSubmitted: false,
                    reactionTime: null,
                    rank: null
                };

                this.broadcastLobbyUpdate();
                this.updateLobbyUI();
                this.showToast(`${data.playerData.name} joined the room!`);
            }
        });

        net.on('host_lobby_update', (msg) => {
            this.settings = msg.settings;
            this.players = msg.players;
            this.mySeatIndex = msg.yourSeat;
            
            document.getElementById('lobby-rules-summary').innerText = 
                `${this.settings.playerCount} Players (${this.settings.playerCount * 4} Cards) • ${this.settings.totalRounds} Rounds • 1st: ${this.settings.points[0]}pts • Theme: ${THEMES[this.settings.theme].name}`;
            
            this.updateLobbyUI();
        });

        net.on('host_game_start', (msg) => {
            this.settings = msg.settings;
            this.players = msg.players;
            this.currentRound = msg.currentRound;
            this.setScreen('gameTable');
            this.renderGameTable();
        });

        net.on('host_deal_cards', (msg) => {
            this.players[this.mySeatIndex].hand = msg.yourHand;
            this.gameState = 'PASSING';
            this.selectedCardIndex = null;
            this.renderPlayerHand();
            this.renderGameTable();
            this.updatePassButtonState();
            window.soundEngine.playCardDeal();
        });

        net.on('client_pass_card', (msg) => {
            if (!this.isHost) return;
            const seat = msg.fromSeat;
            if (this.players[seat]) {
                this.players[seat].pendingCard = msg.card;
                this.renderGameTable();
                this.checkAllPassesSubmitted();
            }
        });

        net.on('host_pass_executed', (msg) => {
            this.players[this.mySeatIndex].hand = msg.yourNewHand;
            this.players[this.mySeatIndex].pendingCard = null;
            this.selectedCardIndex = null;
            this.renderPlayerHand();
            this.renderGameTable();
            this.updatePassButtonState();
            window.soundEngine.playCardPass();
            this.animateCenterPass();
            this.checkPlayer4OfAKind();
        });

        net.on('host_show_triggered', (msg) => {
            this.triggerShowReaction(msg.callerSeat, msg.callerName);
        });

        net.on('client_submit_show', (msg) => {
            if (!this.isHost) return;
            this.recordPlayerSubmit(msg.seatIndex, msg.timestamp);
        });

        net.on('host_round_result', (msg) => {
            this.players = msg.players;
            this.currentRound = msg.currentRound;
            this.displayRoundResults(msg.results);
        });

        net.on('host_match_over', (msg) => {
            this.players = msg.players;
            this.displayMatchOverPodium();
        });
    }

    broadcastLobbyUpdate() {
        if (!this.isHost) return;
        this.players.forEach((p, idx) => {
            if (!p.isAI && p.peerId) {
                window.networkEngine.sendToClient(p.peerId, {
                    type: 'LOBBY_UPDATE',
                    settings: this.settings,
                    players: this.players.map(pl => ({
                        id: pl.id,
                        seat: pl.seat,
                        name: pl.name,
                        avatar: pl.avatar,
                        isAI: pl.isAI,
                        score: pl.score
                    })),
                    yourSeat: idx
                });
            }
        });
    }

    updateLobbyUI() {
        const slotsContainer = document.getElementById('lobby-player-slots');
        if (!slotsContainer) return;
        slotsContainer.innerHTML = '';

        this.players.forEach((p, idx) => {
            const slot = document.createElement('div');
            slot.className = `lobby-slot ${p.isAI ? 'slot-ai' : 'slot-human'}`;
            slot.innerHTML = `
                <div class="slot-avatar">${p.avatar}</div>
                <div class="slot-info">
                    <div class="slot-name">${p.name} ${idx === 0 ? '👑 (Host)' : ''}</div>
                    <div class="slot-badge">${p.isAI ? '🤖 AI Bot' : '👤 Player'}</div>
                </div>
            `;
            slotsContainer.appendChild(slot);
        });
    }

    startMatchFromLobby() {
        if (!this.isHost) return;
        this.currentRound = 1;

        window.networkEngine.broadcast({
            type: 'GAME_START',
            settings: this.settings,
            players: this.players,
            currentRound: this.currentRound
        });

        this.setScreen('gameTable');
        this.startRound();
    }

    // ================= ROUND & GAMEPLAY LOGIC =================
    startRound() {
        this.gameState = 'DEALING';
        this.showTriggered = false;
        this.showPending = false;
        this.showTriggeredBySeat = null;
        this.submitOrder = [];
        this.selectedCardIndex = null;
        this.clearAITimers();

        // Reset player states
        this.players.forEach(p => {
            p.hand = [];
            p.pendingCard = null;
            p.pendingCardIndex = null;
            p.hasSubmitted = false;
            p.reactionTime = null;
            p.rank = null;
            p.roundScore = 0;
        });

        this.screens.roundResult.classList.remove('active');
        document.getElementById('show-panic-overlay').classList.remove('active');

        this.dealCards();
    }

    dealCards() {
        window.soundEngine.playCardDeal();

        const pCount = this.players.length;
        const themeConfig = THEMES[this.settings.theme] || THEMES.royal;
        
        let chosenCategories = [];
        for (let i = 0; i < pCount; i++) {
            chosenCategories.push(themeConfig.cards[i % themeConfig.cards.length]);
        }

        let deck = [];
        chosenCategories.forEach((cardTemplate, catIdx) => {
            for (let i = 0; i < 4; i++) {
                deck.push({
                    id: `${cardTemplate.id}_${catIdx}`,
                    name: cardTemplate.name,
                    symbol: cardTemplate.symbol,
                    color: cardTemplate.color,
                    bgGradient: cardTemplate.bgGradient,
                    rankText: cardTemplate.rankText,
                    uid: `${cardTemplate.id}_${catIdx}_${i}`
                });
            }
        });

        deck = this.shuffle(deck);

        for (let seat = 0; seat < pCount; seat++) {
            this.players[seat].hand = deck.slice(seat * 4, (seat + 1) * 4);
        }

        if (this.isHost && !this.isSinglePlayer) {
            this.players.forEach((p, seat) => {
                if (!p.isAI && p.peerId) {
                    window.networkEngine.sendToClient(p.peerId, {
                        type: 'DEAL_CARDS',
                        yourHand: p.hand
                    });
                }
            });
        }

        this.gameState = 'PASSING';
        this.renderGameTable();
        this.renderPlayerHand();
        this.updatePassButtonState();
        this.checkPlayer4OfAKind();

        this.triggerAIPasses();
    }

    shuffle(array) {
        let arr = [...array];
        let m = arr.length, t, i;
        while (m) {
            i = Math.floor(Math.random() * m--);
            t = arr[m];
            arr[m] = arr[i];
            arr[i] = t;
        }
        return arr;
    }

    renderGameTable() {
        const pCount = this.players.length;
        const roundEl = document.getElementById('table-round-indicator');
        if (roundEl) roundEl.innerText = `Round ${this.currentRound} of ${this.settings.totalRounds}`;
        
        const theme = THEMES[this.settings.theme] || THEMES.royal;
        const themeBadge = document.getElementById('table-theme-badge');
        if (themeBadge) themeBadge.innerHTML = `${theme.icon} ${theme.name} • ${pCount * 4} Cards`;

        const container = document.getElementById('dynamic-opponents-ring');
        if (!container) return;
        container.innerHTML = '';

        for (let i = 1; i < pCount; i++) {
            const seatIdx = (this.mySeatIndex + i) % pCount;
            const opp = this.players[seatIdx];
            if (!opp) continue;

            const isReady = opp.pendingCard !== null;
            const seatEl = document.createElement('div');
            seatEl.className = `opponent-seat-card ${isReady ? 'card-ready' : ''}`;
            seatEl.innerHTML = `
                <div class="opponent-avatar">${opp.avatar}</div>
                <div class="opponent-name">${opp.name}</div>
                <div class="opponent-score">${opp.score} pts</div>
                <div class="opponent-cards-count">
                    <span class="mini-card-back"></span>
                    <span class="mini-card-back"></span>
                    <span class="mini-card-back"></span>
                    <span class="mini-card-back"></span>
                </div>
                <div class="opponent-pass-indicator ${isReady ? 'ready' : ''}">
                    ${isReady ? '✓ Card Ready' : 'Thinking...'}
                </div>
            `;
            container.appendChild(seatEl);
        }
    }

    renderPlayerHand() {
        const handContainer = document.getElementById('player-hand');
        if (!handContainer) return;
        handContainer.innerHTML = '';

        const myPlayer = this.players[this.mySeatIndex];
        if (!myPlayer || !myPlayer.hand || myPlayer.hand.length === 0) return;

        myPlayer.hand.forEach((card, idx) => {
            if (!card) return;

            const isSelected = this.selectedCardIndex === idx;
            const isPendingThis = myPlayer.pendingCard && myPlayer.pendingCard.uid === card.uid;

            const cardEl = document.createElement('div');
            cardEl.className = `playing-card ${isSelected ? 'selected' : ''} ${isPendingThis ? 'pending-pass' : ''}`;
            cardEl.style.background = card.bgGradient || '#1e293b';
            cardEl.innerHTML = `
                <div class="card-corner top-left">
                    <span class="rank">${card.rankText || '●'}</span>
                    <span class="suit">${card.symbol || '🂠'}</span>
                </div>
                <div class="card-center">
                    <span class="symbol-large">${card.symbol || '🂠'}</span>
                    <span class="card-name">${card.name || 'Card'}</span>
                </div>
                <div class="card-corner bottom-right">
                    <span class="rank">${card.rankText || '●'}</span>
                    <span class="suit">${card.symbol || '🂠'}</span>
                </div>
            `;

            cardEl.addEventListener('click', () => {
                if (this.gameState !== 'PASSING' || this.showTriggered || myPlayer.pendingCard !== null) return;
                this.selectedCardIndex = idx;
                window.soundEngine.playCardSelect();
                this.renderPlayerHand();
                this.updatePassButtonState();
            });

            handContainer.appendChild(cardEl);
        });

        this.updateSetProgress();
    }

    updateSetProgress() {
        const myPlayer = this.players[this.mySeatIndex];
        if (!myPlayer || !myPlayer.hand || myPlayer.hand.length === 0) return;

        const counts = {};
        myPlayer.hand.forEach(c => {
            if (c && c.name) {
                counts[c.name] = (counts[c.name] || 0) + 1;
            }
        });

        let maxCount = 0;
        let maxCardName = '';
        let maxSymbol = '';

        for (const [name, count] of Object.entries(counts)) {
            if (count > maxCount) {
                maxCount = count;
                maxCardName = name;
                const card = myPlayer.hand.find(c => c && c.name === name);
                maxSymbol = card ? card.symbol : '';
            }
        }

        const pct = Math.round((maxCount / 4) * 100);
        const badge = document.getElementById('hand-progress-badge');
        if (badge) {
            badge.innerHTML = `
                <div class="progress-label">
                    <span>${maxSymbol} ${maxCardName || 'Set'}: <strong>${maxCount}/4 (${pct}%)</strong></span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: ${pct}%;"></div>
                </div>
            `;
        }

        const submitBtn = document.getElementById('btn-game-submit');
        if (submitBtn) {
            if (maxCount === 4 && !this.showTriggered) {
                submitBtn.classList.add('ready-pulse');
                submitBtn.disabled = false;
                submitBtn.innerHTML = '🌟 4/4 MATCHED! PRESS SUBMIT! 🌟';
                window.soundEngine.playMatchComplete();
            } else {
                submitBtn.classList.remove('ready-pulse');
                submitBtn.disabled = true;
                submitBtn.innerHTML = 'SUBMIT (Matches 4/4)';
            }
        }
    }

    updatePassButtonState() {
        const passBtn = document.getElementById('btn-pass-card');
        if (!passBtn) return;
        const myPlayer = this.players[this.mySeatIndex];
        
        if (myPlayer && myPlayer.pendingCard !== null) {
            passBtn.disabled = true;
            passBtn.innerHTML = '<span>✓ Card Ready (Waiting...)</span>';
            passBtn.classList.remove('active-action');
        } else if (this.selectedCardIndex !== null && this.gameState === 'PASSING' && !this.showTriggered) {
            passBtn.disabled = false;
            passBtn.innerHTML = '<span>📤 Pass Selected Card</span>';
            passBtn.classList.add('active-action');
        } else {
            passBtn.disabled = true;
            passBtn.innerHTML = '<span>📤 Pass Selected Card</span>';
            passBtn.classList.remove('active-action');
        }
    }

    // ================= PASSING CARDS =================
    handleHumanPassCard() {
        if (this.selectedCardIndex === null || this.gameState !== 'PASSING') return;

        const myPlayer = this.players[this.mySeatIndex];
        if (myPlayer.pendingCard !== null) return;

        const cardToPass = myPlayer.hand[this.selectedCardIndex];
        if (!cardToPass) return;

        myPlayer.pendingCard = cardToPass;
        myPlayer.pendingCardIndex = this.selectedCardIndex;

        window.soundEngine.playCardSelect();
        this.updatePassButtonState();
        this.renderPlayerHand();
        this.renderGameTable();

        if (this.isHost) {
            this.checkAllPassesSubmitted();
        } else {
            window.networkEngine.sendToHost({
                type: 'PASS_CARD',
                card: cardToPass,
                fromSeat: this.mySeatIndex
            });
        }
    }

    triggerAIPasses() {
        this.clearAITimers();

        this.players.forEach((p, seat) => {
            if (p.isAI && seat !== this.mySeatIndex && p.pendingCard === null) {
                const delay = 1400 + Math.random() * 1200;
                const timer = setTimeout(() => {
                    if (this.gameState !== 'PASSING' || this.showTriggered || this.showPending) return;
                    this.aiChooseCardToPass(seat);
                    this.renderGameTable();
                    if (this.isHost) {
                        this.checkAllPassesSubmitted();
                    }
                }, delay);
                this.aiPassTimers.push(timer);
            }
        });
    }

    aiChooseCardToPass(seat) {
        const ai = this.players[seat];
        if (!ai || !ai.hand || ai.hand.length === 0 || ai.pendingCard !== null) return;

        const counts = {};
        ai.hand.forEach(c => {
            if (c) counts[c.name] = (counts[c.name] || 0) + 1;
        });

        let minCount = 999;
        let passCandidates = [];

        ai.hand.forEach((card, idx) => {
            if (card) {
                const count = counts[card.name] || 0;
                if (count < minCount) {
                    minCount = count;
                    passCandidates = [{ card, idx }];
                } else if (count === minCount) {
                    passCandidates.push({ card, idx });
                }
            }
        });

        if (passCandidates.length === 0) {
            passCandidates = [{ card: ai.hand[0], idx: 0 }];
        }

        const chosen = passCandidates[Math.floor(Math.random() * passCandidates.length)];
        ai.pendingCard = chosen.card;
        ai.pendingCardIndex = chosen.idx;
    }

    checkAllPassesSubmitted() {
        if (!this.isHost || this.gameState !== 'PASSING' || this.showPending || this.showTriggered) return;

        const allReady = this.players.every(p => p && p.pendingCard !== null && p.pendingCard !== undefined && p.pendingCard.uid);
        if (allReady) {
            this.executePassRotation();
        }
    }

    executePassRotation() {
        if (!this.isHost || this.gameState !== 'PASSING') return;

        const pCount = this.players.length;
        const passedCards = this.players.map(p => p.pendingCard);

        for (let i = 0; i < pCount; i++) {
            const receiverIndex = (i + 1) % pCount;
            const giverCard = passedCards[i];
            const giver = this.players[i];
            const receiver = this.players[receiverIndex];

            const removeIdx = giver.hand.findIndex(c => c && c.uid === giverCard.uid);
            if (removeIdx !== -1) {
                giver.hand.splice(removeIdx, 1);
            } else {
                giver.hand.pop();
            }

            receiver.hand.push(giverCard);

            giver.pendingCard = null;
            giver.pendingCardIndex = null;
        }

        this.selectedCardIndex = null;
        this.animateCenterPass();
        this.renderGameTable();
        this.renderPlayerHand();
        this.updatePassButtonState();
        window.soundEngine.playCardPass();

        if (!this.isSinglePlayer) {
            this.players.forEach((p, seat) => {
                if (!p.isAI && p.peerId) {
                    window.networkEngine.sendToClient(p.peerId, {
                        type: 'PASS_EXECUTED',
                        yourNewHand: p.hand
                    });
                }
            });
        }

        const matchFound = this.checkAllPlayers4OfAKind();

        if (!matchFound && !this.showTriggered) {
            this.triggerAIPasses();
        }
    }

    animateCenterPass() {
        const center = document.getElementById('pass-animation-zone');
        if (!center) return;
        center.classList.add('animating');
        setTimeout(() => {
            center.classList.remove('animating');
        }, 450);
    }

    checkPlayer4OfAKind() {
        const myPlayer = this.players[this.mySeatIndex];
        if (!myPlayer || !myPlayer.hand) return;

        if (this.isSetComplete(myPlayer.hand)) {
            window.soundEngine.playMatchComplete();
        }
    }

    checkAllPlayers4OfAKind() {
        if (!this.isHost || this.showTriggered) return false;

        for (let i = 0; i < this.players.length; i++) {
            const p = this.players[i];
            if (this.isSetComplete(p.hand)) {
                if (p.isAI) {
                    this.showPending = true;
                    this.clearAITimers();
                    const submitDelay = 1200 + Math.random() * 600;
                    setTimeout(() => {
                        if (!this.showTriggered) {
                            this.handleShowDeclaration(i);
                        }
                    }, submitDelay);
                    return true;
                } else if (i === this.mySeatIndex) {
                    return false;
                }
            }
        }
        return false;
    }

    isSetComplete(hand) {
        if (!hand || hand.length !== 4) return false;
        if (hand.some(c => !c || !c.name)) return false;
        return hand.every(c => c.name === hand[0].name);
    }

    // ================= "SHOW" TRIGGER & REACTION PHASE =================
    handleHumanSubmit(isFromPanic) {
        const myPlayer = this.players[this.mySeatIndex];
        if (myPlayer.hasSubmitted) return;

        window.soundEngine.playBuzzer();

        if (!this.showTriggered) {
            if (!this.isSetComplete(myPlayer.hand)) {
                this.showToast("You must collect 4 matching cards to call SHOW first!");
                return;
            }
            this.handleShowDeclaration(this.mySeatIndex);
        } else {
            if (this.isHost) {
                this.recordPlayerSubmit(this.mySeatIndex, performance.now());
            } else {
                window.networkEngine.sendToHost({
                    type: 'SUBMIT_SHOW',
                    seatIndex: this.mySeatIndex,
                    timestamp: performance.now()
                });
                myPlayer.hasSubmitted = true;
                this.updatePanicOverlaySubmitState();
            }
        }
    }

    handleShowDeclaration(callerSeat) {
        if (this.showTriggered) return;
        this.showTriggered = true;
        this.showPending = false;
        this.showTriggeredBySeat = callerSeat;
        this.showStartTime = performance.now();

        const caller = this.players[callerSeat];
        this.submitOrder = [];

        caller.hasSubmitted = true;
        caller.reactionTime = 0;
        caller.rank = 1;
        this.submitOrder.push(callerSeat);

        if (this.isHost && !this.isSinglePlayer) {
            window.networkEngine.broadcast({
                type: 'SHOW_TRIGGERED',
                callerSeat: callerSeat,
                callerName: caller.name
            });
        }

        this.triggerShowReaction(callerSeat, caller.name);

        if (this.isHost) {
            this.triggerAIReactions();
        }
    }

    triggerShowReaction(callerSeat, callerName) {
        this.showTriggered = true;
        this.showPending = false;
        this.showTriggeredBySeat = callerSeat;
        this.showStartTime = performance.now();

        window.soundEngine.playShowSiren();
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]);

        const overlay = document.getElementById('show-panic-overlay');
        if (!overlay) return;

        overlay.classList.add('active');
        document.getElementById('panic-caller-name').innerText = `${callerName} completed 4 matching cards!`;

        const submitBtn = document.getElementById('btn-panic-submit');
        const myPlayer = this.players[this.mySeatIndex];

        if (callerSeat === this.mySeatIndex) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '🎉 YOU COMPLETED 4/4 & CALLED SHOW! 🎉';
            submitBtn.classList.add('submitted');
        } else {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '🚨 TAP SUBMIT NOW! 🚨';
            submitBtn.classList.remove('submitted');
        }

        const timerDisplay = document.getElementById('panic-timer-display');
        clearInterval(this.reactionInterval);
        this.reactionInterval = setInterval(() => {
            if (!myPlayer.hasSubmitted && callerSeat !== this.mySeatIndex) {
                const elapsed = Math.round(performance.now() - this.showStartTime);
                if (timerDisplay) timerDisplay.innerText = `${elapsed} ms`;
            }
        }, 30);
    }

    updatePanicOverlaySubmitState() {
        const submitBtn = document.getElementById('btn-panic-submit');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '✓ SUBMITTED! Waiting for others...';
            submitBtn.classList.add('submitted');
        }
    }

    triggerAIReactions() {
        this.players.forEach((p, seat) => {
            if (p.isAI && seat !== this.showTriggeredBySeat) {
                const reactionDelay = 1000 + Math.random() * 1600;
                const timer = setTimeout(() => {
                    this.recordPlayerSubmit(seat, performance.now());
                }, reactionDelay);
                this.aiReactionTimers.push(timer);
            }
        });

        setTimeout(() => {
            if (this.players.some(p => !p.hasSubmitted)) {
                this.players.forEach((p, seat) => {
                    if (!p.hasSubmitted) {
                        this.recordPlayerSubmit(seat, performance.now());
                    }
                });
            }
        }, 6500);
    }

    recordPlayerSubmit(seatIndex, timestamp) {
        if (!this.isHost) return;

        const player = this.players[seatIndex];
        if (player.hasSubmitted) return;

        player.hasSubmitted = true;
        player.reactionTime = Math.max(0, Math.round(timestamp - this.showStartTime));
        this.submitOrder.push(seatIndex);

        player.rank = this.submitOrder.length;

        if (seatIndex === this.mySeatIndex) {
            this.updatePanicOverlaySubmitState();
        }

        if (this.submitOrder.length === this.players.length) {
            clearInterval(this.reactionInterval);
            setTimeout(() => {
                this.concludeRound();
            }, 800);
        }
    }

    // ================= SCORING & ROUND CONCLUSION =================
    concludeRound() {
        if (!this.isHost) return;

        const pointValues = this.settings.points;

        const results = this.submitOrder.map((seatIdx, rankIdx) => {
            const player = this.players[seatIdx];
            const pts = pointValues[rankIdx] !== undefined ? pointValues[rankIdx] : 0;
            player.roundScore = pts;
            player.score += pts;
            player.rank = rankIdx + 1;

            return {
                seat: seatIdx,
                name: player.name,
                avatar: player.avatar,
                isAI: player.isAI,
                rank: rankIdx + 1,
                points: pts,
                totalScore: player.score,
                reactionTime: player.reactionTime,
                hand: player.hand,
                isCaller: (seatIdx === this.showTriggeredBySeat)
            };
        });

        if (!this.isSinglePlayer) {
            window.networkEngine.broadcast({
                type: 'ROUND_RESULT',
                results: results,
                players: this.players,
                currentRound: this.currentRound
            });
        }

        this.displayRoundResults(results);
    }

    displayRoundResults(results) {
        clearInterval(this.reactionInterval);
        document.getElementById('show-panic-overlay').classList.remove('active');

        window.soundEngine.playRoundWin();

        const modal = document.getElementById('modal-round-result');
        modal.classList.add('active');

        document.getElementById('round-result-title').innerText = `Round ${this.currentRound} Results`;

        const listContainer = document.getElementById('round-rankings-list');
        listContainer.innerHTML = '';

        const medals = ['🥇 1st Place', '🥈 2nd Place', '🥉 3rd Place'];

        results.forEach((r, idx) => {
            const row = document.createElement('div');
            row.className = `result-rank-row rank-${r.rank}`;
            
            let handHtml = '';
            if (r.hand) {
                handHtml = r.hand.map(c => c ? `
                    <span class="mini-card" style="background:${c.bgGradient || '#334155'};" title="${c.name || 'Card'}">
                        ${c.symbol || '🂠'}
                    </span>
                ` : '').join('');
            }

            row.innerHTML = `
                <div class="rank-badge">${medals[idx] || `${idx + 1}th Place`}</div>
                <div class="rank-player">
                    <span class="player-avatar">${r.avatar}</span>
                    <div class="player-details">
                        <strong>${r.name}</strong>
                        <span class="time-stat">${r.isCaller ? '🌟 Completed 4/4 Set' : `⚡ ${r.reactionTime} ms`}</span>
                    </div>
                </div>
                <div class="rank-hand">${handHtml}</div>
                <div class="rank-points">+${r.points} pts</div>
                <div class="rank-total">Total: ${r.totalScore}</div>
            `;
            listContainer.appendChild(row);
        });

        const nextBtn = document.getElementById('btn-next-round');
        if (this.currentRound >= this.settings.totalRounds) {
            nextBtn.innerText = '🏆 View Final Tournament Winner!';
        } else {
            nextBtn.innerText = `Next: Round ${this.currentRound + 1} of ${this.settings.totalRounds} →`;
        }

        if (!this.isHost) {
            nextBtn.style.display = 'none';
            document.getElementById('round-waiting-host').style.display = 'block';
        } else {
            nextBtn.style.display = 'block';
            document.getElementById('round-waiting-host').style.display = 'none';
        }
    }

    handleNextRound() {
        this.screens.roundResult.classList.remove('active');

        if (this.currentRound >= this.settings.totalRounds) {
            if (this.isHost && !this.isSinglePlayer) {
                window.networkEngine.broadcast({
                    type: 'MATCH_OVER',
                    players: this.players
                });
            }
            this.displayMatchOverPodium();
        } else {
            this.currentRound++;
            if (this.isHost) {
                this.startRound();
            }
        }
    }

    displayMatchOverPodium() {
        this.screens.roundResult.classList.remove('active');
        const podiumModal = document.getElementById('modal-game-podium');
        podiumModal.classList.add('active');

        window.soundEngine.playGrandChampion();
        this.launchConfetti();

        const sorted = [...this.players].sort((a, b) => b.score - a.score);

        const winner = sorted[0] || { avatar: '😎', name: 'Winner', score: 0 };
        const second = sorted[1] || { avatar: '🤖', name: '2nd Place', score: 0 };
        const third = sorted[2] || { avatar: '🤖', name: '3rd Place', score: 0 };

        document.getElementById('podium-p1-name').innerText = `${winner.avatar} ${winner.name}`;
        document.getElementById('podium-p1-score').innerText = `${winner.score} pts`;

        document.getElementById('podium-p2-name').innerText = `${second.avatar} ${second.name}`;
        document.getElementById('podium-p2-score').innerText = `${second.score} pts`;

        document.getElementById('podium-p3-name').innerText = `${third.avatar} ${third.name}`;
        document.getElementById('podium-p3-score').innerText = `${third.score} pts`;

        const list = document.getElementById('podium-full-leaderboard');
        list.innerHTML = '';
        sorted.forEach((p, idx) => {
            const item = document.createElement('div');
            item.className = 'leaderboard-row';
            item.innerHTML = `
                <div class="lb-rank">#${idx + 1}</div>
                <div class="lb-player">${p.avatar} ${p.name}</div>
                <div class="lb-score"><strong>${p.score} pts</strong></div>
            `;
            list.appendChild(item);
        });
    }

    launchConfetti() {
        const canvas = document.getElementById('confetti-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = [];
        const colors = ['#f59e0b', '#ec4899', '#3b82f6', '#10b981', '#a855f7', '#ef4444'];

        for (let i = 0; i < 120; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                size: Math.random() * 8 + 5,
                color: colors[Math.floor(Math.random() * colors.length)],
                vx: Math.random() * 4 - 2,
                vy: Math.random() * 5 + 3,
                rot: Math.random() * 360,
                vrot: Math.random() * 10 - 5
            });
        }

        let animationFrame;
        const render = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.rot += p.vrot;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rot * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                ctx.restore();

                if (p.y > canvas.height) {
                    p.y = -20;
                    p.x = Math.random() * canvas.width;
                }
            });
            animationFrame = requestAnimationFrame(render);
        };

        render();

        setTimeout(() => {
            cancelAnimationFrame(animationFrame);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }, 6000);
    }

    clearAITimers() {
        this.aiPassTimers.forEach(t => clearTimeout(t));
        this.aiPassTimers = [];
        this.aiReactionTimers.forEach(t => clearTimeout(t));
        this.aiReactionTimers = [];
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.showGame = new ShowGame();
});
