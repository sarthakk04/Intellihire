package com.sarthak.intellihire_ai.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final StatusWebSocketHandler statusWebSocketHandler;

    public WebSocketConfig(StatusWebSocketHandler statusWebSocketHandler) {
        this.statusWebSocketHandler = statusWebSocketHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(statusWebSocketHandler, "/ws-status")
                .setAllowedOrigins("http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173");
    }
}
