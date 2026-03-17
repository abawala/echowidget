/**
 * Echo Fragrance Chat Widget
 * Embeddable chat widget for n8n webhook integration
 * 
 * Usage: Add this to your website:
 * <script src="path/to/chat-widget.js"></script>
 * <script>
 *   EchoChatWidget.init({
 *     webhookUrl: 'YOUR_N8N_WEBHOOK_URL',
 *     position: 'bottom-right' // or 'bottom-left'
 *   });
 * </script>
 */

(function() {
    'use strict';

    const EchoChatWidget = {
        config: {
            webhookUrl: 'https://n8n.n8n-abawala.uk/webhook/06f777e5-7308-4331-a23e-5185c3665011/chat',
            position: 'bottom-right',
            sessionId: 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
        },

        elements: {},
        isOpen: false,
        isLoading: false,
        conversationHistory: [],

        /**
         * Initialize the widget
         */
        init: function(options) {
            // Merge options
            Object.assign(this.config, options);

            // Inject styles
            this.injectStyles();

            // Create widget HTML
            this.createWidget();

            // Setup event listeners
            this.setupEventListeners();

            console.log('Echo Fragrance Chat Widget initialized');
        },

        /**
         * Inject CSS styles
         */
        injectStyles: function() {
            const styleId = 'echo-chat-widget-styles';
            if (document.getElementById(styleId)) return;

            const styles = `
                #echo-chat-widget-container {
                    position: fixed;
                    ${this.config.position === 'bottom-left' ? 'left: 20px;' : 'right: 20px;'}
                    bottom: 20px;
                    z-index: 999999;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                }

                .echo-chat-widget-button {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #533483 0%, #7c3aed 100%);
                    color: white;
                    border: none;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 28px;
                    box-shadow: 0 4px 16px rgba(83, 52, 131, 0.4);
                    transition: all 0.3s ease;
                    z-index: 1000;
                }

                .echo-chat-widget-button:hover {
                    transform: scale(1.1);
                    box-shadow: 0 6px 20px rgba(83, 52, 131, 0.5);
                }

                .echo-chat-widget-button.open {
                    transform: rotate(90deg);
                }

                .echo-chat-widget-window {
                    position: absolute;
                    ${this.config.position === 'bottom-left' ? 'left: 0;' : 'right: 0;'}
                    bottom: 80px;
                    width: 420px;
                    height: 600px;
                    background: rgba(255, 255, 255, 0.95);
                    border-radius: 20px;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
                    display: none;
                    flex-direction: column;
                    overflow: hidden;
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(212, 175, 55, 0.3);
                    animation: slideUp 0.3s ease-out;
                }

                .echo-chat-widget-window.open {
                    display: flex;
                }

                @keyframes slideUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .echo-chat-header {
                    background: linear-gradient(135deg, #1a1a2e 0%, #533483 100%);
                    color: white;
                    padding: 20px;
                    text-align: center;
                    border-bottom: 2px solid rgba(212, 175, 55, 0.5);
                }

                .echo-chat-header h2 {
                    font-size: 18px;
                    font-weight: 700;
                    letter-spacing: 0.5px;
                    margin-bottom: 5px;
                }

                .echo-chat-header p {
                    font-size: 11px;
                    opacity: 0.8;
                    font-weight: 300;
                }

                .echo-status-indicator {
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    background: #4ade80;
                    border-radius: 50%;
                    margin-right: 6px;
                    animation: pulse 2s infinite;
                }

                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.5; }
                }

                .echo-messages-container {
                    flex: 1;
                    overflow-y: auto;
                    padding: 20px;
                    background: linear-gradient(to bottom, rgba(245, 245, 250, 0.5), rgba(250, 248, 245, 0.8));
                    scroll-behavior: smooth;
                }

                .echo-message {
                    margin-bottom: 15px;
                    display: flex;
                    animation: slideIn 0.3s ease-out;
                }

                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .echo-message.user {
                    justify-content: flex-end;
                }

                .echo-message.bot {
                    justify-content: flex-start;
                }

                .echo-message-content {
                    max-width: 75%;
                    padding: 12px 16px;
                    border-radius: 15px;
                    word-wrap: break-word;
                    line-height: 1.4;
                    font-size: 13px;
                }

                .echo-message.user .echo-message-content {
                    background: linear-gradient(135deg, #533483 0%, #7c3aed 100%);
                    color: white;
                    border-bottom-right-radius: 4px;
                    box-shadow: 0 2px 8px rgba(83, 52, 131, 0.3);
                }

                .echo-message.bot .echo-message-content {
                    background: white;
                    color: #1a1a2e;
                    border-bottom-left-radius: 4px;
                    border: 1px solid rgba(212, 175, 55, 0.2);
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                }

                .echo-typing-indicator {
                    display: flex;
                    gap: 4px;
                    padding: 12px 16px;
                }

                .echo-typing-dot {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: #d4af37;
                    animation: typing 1.4s infinite;
                }

                .echo-typing-dot:nth-child(2) {
                    animation-delay: 0.2s;
                }

                .echo-typing-dot:nth-child(3) {
                    animation-delay: 0.4s;
                }

                @keyframes typing {
                    0%, 60%, 100% {
                        opacity: 0.3;
                        transform: translateY(0);
                    }
                    30% {
                        opacity: 1;
                        transform: translateY(-10px);
                    }
                }

                .echo-input-area {
                    padding: 15px;
                    background: white;
                    border-top: 1px solid rgba(212, 175, 55, 0.2);
                    display: flex;
                    gap: 10px;
                    align-items: flex-end;
                }

                .echo-input-wrapper {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    background: rgba(245, 245, 250, 0.8);
                    border: 1px solid rgba(212, 175, 55, 0.3);
                    border-radius: 25px;
                    padding: 0 15px;
                    transition: all 0.3s ease;
                }

                .echo-input-wrapper:focus-within {
                    border-color: #533483;
                    box-shadow: 0 0 0 2px rgba(83, 52, 131, 0.1);
                    background: white;
                }

                .echo-chat-input {
                    flex: 1;
                    border: none;
                    background: transparent;
                    padding: 10px 0;
                    font-size: 13px;
                    outline: none;
                    color: #1a1a2e;
                    font-family: inherit;
                }

                .echo-chat-input::placeholder {
                    color: #999;
                }

                .echo-send-btn {
                    background: linear-gradient(135deg, #533483 0%, #7c3aed 100%);
                    color: white;
                    border: none;
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.3s ease;
                    font-size: 16px;
                    flex-shrink: 0;
                    box-shadow: 0 4px 12px rgba(83, 52, 131, 0.3);
                }

                .echo-send-btn:hover {
                    transform: scale(1.05);
                    box-shadow: 0 6px 16px rgba(83, 52, 131, 0.4);
                }

                .echo-send-btn:active {
                    transform: scale(0.95);
                }

                .echo-send-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                    transform: scale(1);
                }

                .echo-messages-container::-webkit-scrollbar {
                    width: 6px;
                }

                .echo-messages-container::-webkit-scrollbar-track {
                    background: transparent;
                }

                .echo-messages-container::-webkit-scrollbar-thumb {
                    background: rgba(212, 175, 55, 0.3);
                    border-radius: 3px;
                }

                .echo-messages-container::-webkit-scrollbar-thumb:hover {
                    background: rgba(212, 175, 55, 0.5);
                }

                .echo-error-message {
                    background: #fee2e2;
                    color: #991b1b;
                    padding: 10px 12px;
                    border-radius: 8px;
                    font-size: 12px;
                    margin-bottom: 10px;
                    border-left: 3px solid #dc2626;
                }

                @media (max-width: 600px) {
                    .echo-chat-widget-window {
                        width: calc(100vw - 40px);
                        height: 70vh;
                        max-height: 500px;
                    }

                    .echo-message-content {
                        max-width: 85%;
                    }
                }
            `;

            const styleElement = document.createElement('style');
            styleElement.id = styleId;
            styleElement.textContent = styles;
            document.head.appendChild(styleElement);
        },

        /**
         * Create widget HTML
         */
        createWidget: function() {
            const container = document.createElement('div');
            container.id = 'echo-chat-widget-container';

            container.innerHTML = `
                <button class="echo-chat-widget-button" id="echo-chat-toggle" title="Open Chat">💬</button>
                <div class="echo-chat-widget-window" id="echo-chat-window">
                    <div class="echo-chat-header">
                        <h2>✨ Echofragrance</h2>
                        <p><span class="echo-status-indicator"></span>Online & Ready to Help</p>
                    </div>
                    <div class="echo-messages-container" id="echo-messages"></div>
                    <div class="echo-input-area">
                        <div class="echo-input-wrapper">
                            <input 
                                type="text" 
                                class="echo-chat-input" 
                                id="echo-input" 
                                placeholder="Ask about our fragrances..."
                                autocomplete="off"
                            >
                        </div>
                        <button class="echo-send-btn" id="echo-send" title="Send message">➤</button>
                    </div>
                </div>
            `;

            document.body.appendChild(container);

            // Store references
            this.elements = {
                container: container,
                toggle: document.getElementById('echo-chat-toggle'),
                window: document.getElementById('echo-chat-window'),
                messages: document.getElementById('echo-messages'),
                input: document.getElementById('echo-input'),
                send: document.getElementById('echo-send')
            };

            // Add welcome message
            this.addWelcomeMessage();
        },

        /**
         * Setup event listeners
         */
        setupEventListeners: function() {
            this.elements.toggle.addEventListener('click', () => this.toggleWidget());
            this.elements.send.addEventListener('click', () => this.sendMessage());
            this.elements.input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        },

        /**
         * Toggle widget visibility
         */
        toggleWidget: function() {
            this.isOpen = !this.isOpen;
            this.elements.window.classList.toggle('open');
            this.elements.toggle.classList.toggle('open');
            
            if (this.isOpen) {
                this.elements.input.focus();
            }
        },

        /**
         * Add welcome message
         */
        addWelcomeMessage: function() {
            const msg = {
                type: 'bot',
                text: 'Hello! Welcome to Echofragrance—your destination for authentic Arabian perfumes.\n\nHow can I assist you today? Would you like a fragrance recommendation, information on our products, or help with something else?'
            };
            this.conversationHistory.push(msg);
            this.displayMessage(msg);
        },

        /**
         * Send message
         */
        sendMessage: async function() {
            const message = this.elements.input.value.trim();
            
            if (!message || this.isLoading) return;

            // Add user message
            const userMsg = { type: 'user', text: message };
            this.conversationHistory.push(userMsg);
            this.displayMessage(userMsg);

            // Clear input
            this.elements.input.value = '';

            // Show typing indicator
            this.isLoading = true;
            this.elements.send.disabled = true;
            this.showTypingIndicator();

            try {
                const response = await fetch(this.config.webhookUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        chatInput: message,
                        sessionId: this.config.sessionId
                    })
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                
                // Remove typing indicator
                this.removeTypingIndicator();

                // Add bot response
                const botMsg = { type: 'bot', text: data.output };
                this.conversationHistory.push(botMsg);
                this.displayMessage(botMsg);

            } catch (error) {
                console.error('Error:', error);
                this.removeTypingIndicator();
                
                const errorMsg = {
                    type: 'bot',
                    text: '⚠️ Sorry, I encountered an error. Please try again.',
                    isError: true
                };
                this.conversationHistory.push(errorMsg);
                this.displayMessage(errorMsg);
            } finally {
                this.isLoading = false;
                this.elements.send.disabled = false;
                this.elements.input.focus();
            }
        },

        /**
         * Display message
         */
        displayMessage: function(msg) {
            const messageDiv = document.createElement('div');
            messageDiv.className = `echo-message ${msg.type}`;

            if (msg.isError) {
                messageDiv.innerHTML = `<div class="echo-error-message">${this.escapeHtml(msg.text)}</div>`;
            } else {
                const contentDiv = document.createElement('div');
                contentDiv.className = 'echo-message-content';
                contentDiv.textContent = msg.text;
                messageDiv.appendChild(contentDiv);
            }

            this.elements.messages.appendChild(messageDiv);
            this.elements.messages.scrollTop = this.elements.messages.scrollHeight;
        },

        /**
         * Show typing indicator
         */
        showTypingIndicator: function() {
            const typingDiv = document.createElement('div');
            typingDiv.className = 'echo-message bot';
            typingDiv.id = 'echo-typing-indicator';
            typingDiv.innerHTML = `
                <div class="echo-typing-indicator">
                    <div class="echo-typing-dot"></div>
                    <div class="echo-typing-dot"></div>
                    <div class="echo-typing-dot"></div>
                </div>
            `;
            this.elements.messages.appendChild(typingDiv);
            this.elements.messages.scrollTop = this.elements.messages.scrollHeight;
        },

        /**
         * Remove typing indicator
         */
        removeTypingIndicator: function() {
            const typingIndicator = document.getElementById('echo-typing-indicator');
            if (typingIndicator) {
                typingIndicator.remove();
            }
        },

        /**
         * Escape HTML
         */
        escapeHtml: function(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
    };

    // Expose to global scope
    window.EchoChatWidget = EchoChatWidget;

})();
