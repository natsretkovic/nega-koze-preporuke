import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import * as signalR from '@microsoft/signalr';
import { apiService } from '../services/apiService';
import Navbar from '../components/navbar';
import { supabase } from '../services/supabaseClient';

export default function Chat({ mojId }) {
    const { partnerId } = useParams();
    const [sidebarChats, setSidebarChats] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const connection = useRef(null);
    const scrollRef = useRef(null);
    const [editingMessageId, setEditingMessageId] = useState(null);
    const [editInput, setEditInput] = useState("");


    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const selectChat = useCallback(async (chat) => {
        setActiveChat(chat);
        setMessages([]);

        if (connection.current && connection.current.state === signalR.HubConnectionState.Connected) {
            try {
                await connection.current.invoke("PrikljuciSe", chat.chatId);
                if (!chat.jeNov) {
                    const history = await connection.current.invoke("UcitajIstoriju", chat.chatId);
                    setMessages(history);
                }
            } catch (err) {
                console.error("Greška kod istorije", err);
            }
        }
    }, []);

    useEffect(() => {
        let isMounted = true;
        const newConnection = new signalR.HubConnectionBuilder()
            .withUrl("http://localhost:5102/chat", {
                withCredentials: true
            })
            .withAutomaticReconnect()
            .build();

        newConnection.on("PrimljenaPoruka", (msg) => {
            if (isMounted) {
                setMessages(prev => [...prev, msg]);
            }
        });
        newConnection.on("PorukaObrisana", (id) => {
            setMessages(prev => prev.filter(m => m.id !== id));
        });

        newConnection.on("PorukaIspravljena", (data) => {
            setMessages(prev => prev.map(m =>
                m.id === data.id ? { ...m, text: data.text } : m
            ));
        });

        const startConnection = async () => {
            try {
                await newConnection.start();
                if (isMounted) {
                    connection.current = newConnection;
                    if (partnerId && mojId) {
                        const generisaniChatId = [mojId, partnerId].sort().join("_");
                        selectChat({ chatId: generisaniChatId, jeNov: true });
                    }
                }
            } catch (err) {
                console.error("SignalR connection error ", err);
            }
        };

        startConnection();

        return () => {
            isMounted = false;
            if (newConnection.state === signalR.HubConnectionState.Connected) {
                newConnection.stop();
            }
        };
    }, [mojId, partnerId, selectChat]);


    useEffect(() => {
        const loadSidebar = async () => {
            if (mojId) {
                try {
                    const data = await apiService.getUserChats(mojId);
                    const partnerIds = data.map(c => c.chatId.split("_").find(id => id !== mojId));

                    const { data: users, error } = await supabase
                        .from('users') 
                        .select('id, username')
                        .in('id', partnerIds);

                    if (error) throw error;

                    const namesMap = users.reduce((acc, user) => {
                        acc[user.id] = user.username;
                        return acc;
                    }, {});

                    const enriched = data.map(c => {
                        const pId = c.chatId.split("_").find(id => id !== mojId);
                        return {
                            ...c,
                            displayName: namesMap[pId] || "Korisnik " + pId.substring(0, 5)
                        };
                    });

                    setSidebarChats(enriched);
                } catch (err) {
                    console.error("Greška kod sidebara", err);
                }
            }
        };
        loadSidebar();
    }, [mojId]);

    const handleSend = async () => {
        if (!input.trim() || !activeChat || !connection.current) return;


        const ids = activeChat.chatId.split("_");
        const receiverId = ids.find(id => id !== mojId);

        try {
            await connection.current.invoke("PosaljiPoruku", activeChat.chatId, mojId, receiverId, input);
            setInput('');

            if (activeChat.jeNov) {
                setActiveChat(prev => ({ ...prev, jeNov: false }));
            }
        } catch (err) {
            console.error("Greška kod slanja", err);
        }
    };

    const deleteMessage = async (porId) => {
        if (connection.current) {
            try {
                await connection.current.invoke("ObrisiPoruku", activeChat.chatId, porId);
            } catch (err) {
                console.error("Greška kod brisanja por", err);
            }
        }
    };
    const pokreniEdit = (poruka) => {
        setEditingMessageId(poruka.id);
        setEditInput(poruka.text);
    };

    const sacuvajEdit = async (porId) => {
        if (!editInput.trim() || !connection.current) return;
        try {
            await connection.current.invoke("EditujPoruku", activeChat.chatId, porId, editInput);
            setEditingMessageId(null);
        } catch (err) {
            console.error("Greška kod edita poruke", err);
        }
    };

    return (
        <div style={{ background: '#f8fafc', height: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <div style={layoutStyle}>
                <div style={sidebarStyle}>
                    <h2 style={{ padding: '20px', borderBottom: '1px solid #e2e8f0' }}>Chats</h2>
                    {sidebarChats.map(c => (
                        <div key={c.chatId} onClick={() => selectChat(c)}
                            style={{ ...chatItemStyle, background: activeChat?.chatId === c.chatId ? '#eff6ff' : 'transparent' }}>
                            <div>
                                <div style={{ fontWeight: '600', color: '#1e293b' }}>
                                    {c.displayName}
                                </div>
                                <div style={lastMsgStyle}>
                                    {c.poslednjaPoruka || "Započni razgovor"}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div style={chatWindowStyle}>
                    {activeChat ? (
                        <>
                            <div style={messagesAreaStyle} ref={scrollRef}>
                                {messages.map((m, idx) => (
                                    <div key={idx} style={{ ...messageRowStyle, justifyContent: m.senderId === mojId ? 'flex-end' : 'flex-start' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

                                            {m.senderId === mojId && editingMessageId !== m.id && (
                                                <div style={{ display: 'flex', gap: '5px', fontSize: '14px', cursor: 'pointer' }}>
                                                    <span onClick={() => pokreniEdit(m)}>✏️</span>
                                                    <span onClick={() => deleteMessage(m.id)}>🗑️</span>
                                                </div>
                                            )}

                                            <div style={{
                                                ...bubbleStyle,
                                                background: m.senderId === mojId ? '#3b82f6' : 'white',
                                                color: m.senderId === mojId ? 'white' : '#1e293b'
                                            }}>
                                                {editingMessageId === m.id ? (
                                                    <div style={{ display: 'flex', gap: '5px' }}>
                                                        <input
                                                            value={editInput}
                                                            onChange={(e) => setEditInput(e.target.value)}
                                                            style={{ border: 'none', borderRadius: '4px', padding: '2px' }}
                                                        />
                                                        <button onClick={() => sacuvajEdit(m.id)} style={confirmBtnStyle}>✓</button>
                                                        <button onClick={() => setEditingMessageId(null)} style={cancelBtnStyle}>X</button>
                                                    </div>
                                                ) : (
                                                    m.text
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div style={inputAreaStyle}>
                                <input value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSend()} placeholder="Poruka..." style={inputStyle} />
                                <button onClick={handleSend} style={sendBtnStyle}>Pošalji</button>
                            </div>
                        </>
                    ) : (
                        <div style={emptyStateStyle}><h3>Izaberite chat</h3></div>
                    )}
                </div>
            </div>
        </div>
    );
}

const confirmBtnStyle = { background: '#22c55e', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' };
const cancelBtnStyle = { background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' };
const layoutStyle = { display: 'flex', flex: 1, margin: '20px auto', width: '90%', maxWidth: '1200px', background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' };
const sidebarStyle = { width: '300px', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' };
const chatWindowStyle = { flex: 1, display: 'flex', flexDirection: 'column', background: '#f8fafc' };
const chatItemStyle = { display: 'flex', gap: '12px', padding: '15px', cursor: 'pointer', borderBottom: '1px solid #f8fafc' };
const lastMsgStyle = { fontSize: '12px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '180px' };
const messagesAreaStyle = { flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' };
const messageRowStyle = { display: 'flex', width: '100%' };
const bubbleStyle = { maxWidth: '100%', padding: '10px 15px', fontSize: '14px', borderRadius: '12px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' };
const inputAreaStyle = { padding: '20px', background: 'white', display: 'flex', gap: '10px', borderTop: '1px solid #e2e8f0' };
const inputStyle = { flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none' };
const sendBtnStyle = { padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' };
const emptyStateStyle = { margin: 'auto', textAlign: 'center', color: '#64748b' };