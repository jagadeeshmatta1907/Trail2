/**
 * SHOW! Card Game - P2P Multiplayer Network Engine
 * Uses PeerJS (WebRTC) for instant serverless rooms with zero configuration.
 */

class NetworkEngine {
    constructor() {
        this.peer = null;
        this.isHost = false;
        this.roomCode = null;
        this.myPlayerId = null;
        this.hostConn = null;
        this.clientConns = new Map();
        this.eventListeners = new Map();
        this.isMultiplayer = false;
    }

    on(event, callback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event).push(callback);
    }

    emit(event, data) {
        if (this.eventListeners.has(event)) {
            this.eventListeners.get(event).forEach(cb => {
                try { cb(data); } catch (err) { console.error(`Error in event ${event}:`, err); }
            });
        }
    }

    generateRoomCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 5; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }

    getPeerIdFromRoomCode(code) {
        return `show-game-v1-${code.toUpperCase().trim()}`;
    }

    createRoom(roomCode, hostPlayerData, onReady, onError) {
        this.isHost = true;
        this.isMultiplayer = true;
        this.roomCode = roomCode || this.generateRoomCode();
        const peerId = this.getPeerIdFromRoomCode(this.roomCode);

        if (this.peer) this.peer.destroy();

        try {
            if (typeof Peer === 'undefined') {
                console.warn("PeerJS not loaded");
                if (onError) onError(new Error("PeerJS library not loaded"));
                return;
            }

            this.peer = new Peer(peerId, {
                debug: 1,
                config: {
                    iceServers: [
                        { urls: 'stun:stun.l.google.com:19302' },
                        { urls: 'stun:stun1.l.google.com:19302' }
                    ]
                }
            });

            this.peer.on('open', (id) => {
                this.myPlayerId = id;
                if (onReady) onReady(this.roomCode);
                this.emit('host_ready', { roomCode: this.roomCode, hostId: id });
            });

            this.peer.on('connection', (conn) => {
                this.handleIncomingClient(conn);
            });

            this.peer.on('error', (err) => {
                console.error("PeerJS error:", err);
                if (onError) onError(err);
                this.emit('network_error', err);
            });

        } catch (e) {
            console.error("Failed to initialize PeerJS:", e);
            if (onError) onError(e);
        }
    }

    handleIncomingClient(conn) {
        conn.on('open', () => {
            this.clientConns.set(conn.peer, conn);

            conn.on('data', (data) => {
                this.handleClientMessage(conn.peer, data);
            });

            conn.on('close', () => {
                this.clientConns.delete(conn.peer);
                this.emit('player_disconnected', { peerId: conn.peer });
            });
        });
    }

    joinRoom(roomCode, playerData, onConnected, onError) {
        this.isHost = false;
        this.isMultiplayer = true;
        this.roomCode = roomCode.toUpperCase().trim();
        const targetPeerId = this.getPeerIdFromRoomCode(this.roomCode);

        if (this.peer) this.peer.destroy();

        try {
            if (typeof Peer === 'undefined') {
                if (onError) onError(new Error("PeerJS library not loaded"));
                return;
            }

            this.peer = new Peer({
                debug: 1,
                config: {
                    iceServers: [
                        { urls: 'stun:stun.l.google.com:19302' },
                        { urls: 'stun:stun1.l.google.com:19302' }
                    ]
                }
            });

            this.peer.on('open', (myId) => {
                this.myPlayerId = myId;
                const conn = this.peer.connect(targetPeerId, { reliable: true });
                this.hostConn = conn;

                conn.on('open', () => {
                    conn.send({
                        type: 'JOIN_REQUEST',
                        playerData: playerData,
                        peerId: myId
                    });

                    if (onConnected) onConnected(this.roomCode);
                    this.emit('connected_to_host', { roomCode: this.roomCode });
                });

                conn.on('data', (data) => {
                    this.handleHostMessage(data);
                });

                conn.on('close', () => {
                    this.emit('disconnected_from_host');
                });

                conn.on('error', (err) => {
                    console.error("Connection error with host:", err);
                    if (onError) onError(err);
                });
            });

            this.peer.on('error', (err) => {
                console.error("PeerJS error:", err);
                if (onError) onError(err);
                this.emit('network_error', err);
            });

        } catch (e) {
            console.error("Failed to join room:", e);
            if (onError) onError(e);
        }
    }

    handleClientMessage(senderPeerId, msg) {
        if (!msg || !msg.type) return;

        switch (msg.type) {
            case 'JOIN_REQUEST':
                this.emit('client_join_request', {
                    peerId: senderPeerId,
                    playerData: msg.playerData
                });
                break;
            case 'PASS_CARD':
                this.emit('client_pass_card', {
                    peerId: senderPeerId,
                    card: msg.card,
                    fromSeat: msg.fromSeat
                });
                break;
            case 'SUBMIT_SHOW':
                this.emit('client_submit_show', {
                    peerId: senderPeerId,
                    seatIndex: msg.seatIndex,
                    timestamp: msg.timestamp || performance.now()
                });
                break;
            default:
                this.emit('client_custom_msg', { sender: senderPeerId, message: msg });
        }
    }

    handleHostMessage(msg) {
        if (!msg || !msg.type) return;
        this.emit(`host_${msg.type.toLowerCase()}`, msg);
    }

    sendToClient(peerId, message) {
        const conn = this.clientConns.get(peerId);
        if (conn && conn.open) {
            conn.send(message);
        }
    }

    broadcast(message) {
        this.clientConns.forEach((conn) => {
            if (conn.open) {
                conn.send(message);
            }
        });
    }

    sendToHost(message) {
        if (this.hostConn && this.hostConn.open) {
            this.hostConn.send(message);
        }
    }

    disconnect() {
        if (this.peer) {
            this.peer.destroy();
            this.peer = null;
        }
        this.clientConns.clear();
        this.hostConn = null;
        this.isMultiplayer = false;
        this.isHost = false;
        this.roomCode = null;
    }
}

window.networkEngine = new NetworkEngine();
