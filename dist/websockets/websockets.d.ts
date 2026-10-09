import WebSocket from 'ws';
import { WebSocketModel } from './websocket_functions';
export declare class FirstockWebSocket {
    tokens?: string[];
    option_greeks_tokens?: string[];
    order_data?: (data: any) => void;
    position_data?: (data: any) => void;
    subscribe_feed_data?: (data: any) => void;
    subscribe_option_greeks_data?: (data: any) => void;
    on_reconnect?: (ws: WebSocket) => void;
    constructor(options?: {
        tokens?: string[];
        option_greeks_tokens?: string[];
        order_data?: (data: any) => void;
        position_data?: (data: any) => void;
        subscribe_feed_data?: (data: any) => void;
        subscribe_option_greeks_data?: (data: any) => void;
        on_reconnect?: (ws: WebSocket) => void;
    });
    toDict(): WebSocketModel;
}
