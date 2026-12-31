"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Firstock = void 0;
const axios_1 = __importDefault(require("axios"));
const sha256 = __importStar(require("sha256"));
const ws_1 = __importDefault(require("ws"));
const AFirstock_1 = __importDefault(require("./AFirstock"));
const commonFunction_1 = require("../shared/commonFunction");
const constant_1 = require("../shared/constant");
const websocket_functions_1 = require("../websockets/websocket_functions");
// interface Config {
//   scheme?: string;
//   host?: string;
//   path?: string;
//   source?: string;
//   accept_encoding?: string;
//   accept_language?: string;
//   origin?: string;
//   max_websocket_connection_retries?: number;
//   time_interval?: number;
//   [key: string]: any;
// }
const axiosInterceptor = axios_1.default.create({
    baseURL: constant_1.API_LINK,
});
class Firstock extends AFirstock_1.default {
    constructor() {
        super();
        this.jsonObj = {};
        this.token = "";
        this.userId = "";
    }
    /**
     * Authenticates the user with Firstock using credentials and retrieves a session token (susertoken).
     *
     * This method sends a secure login request to the Firstock API with SHA256-hashed password and TOTP (if applicable),
     * and stores the received session token locally for future authenticated requests.
     *
     * On success, updates the instance with `token` and `userId`, and saves the token to a configuration file.
     *
     * @param {Object} params - Login parameters.
     * @param {string} params.userId - Firstock user ID (e.g., AB1234).
     * @param {string} params.password - Plain password (will be SHA256 hashed before sending).
     * @param {string} params.TOTP - Two-factor authentication code, if enabled.
     * @param {string} params.vendorCode - Unique vendor code provided by Firstock.
     * @param {string} params.apiKey - API key issued by Firstock.
     *
     * @param {function} callBack - Callback with `(error, result)`:
     * - `error`: Error object if login fails.
     * - `result`: Parsed response containing login information and token if successful.
     */
    login({ userId, password, TOTP, vendorCode, apiKey }, callBack) {
        const encryptedPassword = sha256.default(password);
        axiosInterceptor
            .post(`login`, {
            userId,
            password: encryptedPassword,
            TOTP,
            vendorCode,
            apiKey,
        })
            .then((response) => {
            const { data } = response;
            this.token = data.data.susertoken;
            this.userId = data.data.actid;
            const finished = (error) => {
                if (error) {
                    callBack(error, null);
                    return;
                }
                callBack(null, data);
            };
            (0, commonFunction_1.readData)((err, jsonData) => {
                if (err) {
                    if (err instanceof Error &&
                        err.message === "Unexpected end of JSON input") {
                        let obj = {};
                        obj[data.data.actid] = {
                            jKey: data.data.susertoken,
                        };
                        (0, commonFunction_1.saveData)(Object.assign({}, obj), "config.json", finished);
                    }
                    else {
                        callBack(err instanceof Error ? err : new Error(err), null);
                    }
                }
                else if (jsonData) {
                    jsonData[data.data.actid] = {
                        jKey: data.data.susertoken,
                    };
                    (0, commonFunction_1.saveData)(Object.assign({}, jsonData), "config.json", finished);
                }
                else {
                    callBack(new Error("No JSON data returned"), null);
                }
            });
        })
            .catch((error) => {
            callBack((0, commonFunction_1.handleError)(error), null);
        });
    }
    /**
     * Fetches the Option Chain data from the Firstock API.
     *
     * This method retrieves nearby call and put option contracts for a given symbol and strike price.
     * It's useful for constructing an option chain view or for identifying options for trading.
     *
     * The user must be logged in before calling this method (valid `jKey` required).
     *
     * @param {Object} params - Parameters required to fetch the option chain.
     * @param {string} params.userId - Your Firstock user ID (must be same as used during login).
     * @param {string} params.exchange - Exchange name (typically `"NFO"` for NSE options).
     * @param {string} params.symbol - Underlying symbol or index (e.g., `"NIFTY"`).
     * @param {string|number} params.strikePrice - Central strike price to base the option chain on.
     * @param {string|number} params.count - Number of strike levels above and below the central price to retrieve.
     * @param {string} [params.expiry] - (Optional) Expiry date of options in `DDMONYY` format (e.g., `"17APR25"`).
     *
     * @param {function} callBack - A callback function receiving `(error, result)`.
     *                              On success, `result` contains an array of option contracts:
     *                              - `exchange`: "NFO"
     *                              - `lotSize`: Lot size of contract
     *                              - `optionType`: "CE" or "PE"
     *                              - `strikePrice`: Strike price of the contract
     *                              - `tradingSymbol`: Usable symbol to place orders
     *                              - `lastTradedPrice`: LTP of the option
     */
    optionChain(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`optionChain`, Object.assign({ userId,
                            jKey, exchange: params.exchange, symbol: params.symbol, strikePrice: params.strikePrice, count: params.count }, (params.expiry && { expiry: params.expiry })))
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Fetches intraday candlestick data for a given trading symbol and interval.
     *
     * This method provides time-series data (OHLCV) for short-term intervals like 1min, 2min, 5min, etc.
     * It's ideal for charting, intraday analysis, and short-term strategy backtesting.
     *
     * ⚠️ The user must be logged in (valid jKey) before calling this method.
     *
     * @param {Object} params - Parameters for fetching time price series.
     * @param {string} params.userId - Firstock user ID (same as used during login).
     * @param {string} params.exchange - Exchange code (e.g., "NSE", "BSE", "NFO").
     * @param {string} params.tradingSymbol - Symbol or instrument for intraday data (e.g., "NIFTY").
     * @param {string} params.startTime - Start time in `"HH:MM:SS DD-MM-YYYY"` format (24-hour clock).
     * @param {string} params.endTime - End time in `"HH:MM:SS DD-MM-YYYY"` format.
     * @param {string|number} params.interval - Candle interval (e.g., `"1mi"`, `"2mi"`, `"5mi"`).
     *
     * @param {function} callBack - Callback function receiving `(error, result)`.
     *                              On success, result includes an array of candlestick objects:
     *                              - `time`: ISO timestamp
     *                              - `epochTime`: UNIX time
     *                              - `open`, `high`, `low`, `close`: Prices for the interval
     *                              - `volume`: Volume during the interval
     *                              - `oi`: Open interest (if applicable)
     */
    timePriceSeries(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`timePriceSeries`, {
                            userId,
                            jKey,
                            exchange: params.exchange,
                            tradingSymbol: params.tradingSymbol,
                            endTime: params.endTime,
                            startTime: params.startTime,
                            interval: params.interval,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    // Implement other abstract methods from AFirstock
    getPosts() {
        throw new Error("Method 'getPosts()' must be implemented.");
    }
    getUsers() {
        throw new Error("Method 'getUsers()' must be implemented.");
    }
    getPostByUserId() {
        throw new Error("Method 'getPostByUserId()' must be implemented.");
    }
    /**
     * Logs the user out of the Firstock platform and invalidates the session token (`jKey`).
     *
     * This method securely ends the authenticated session by calling the Firstock `/logout` API.
     * It ensures that the session token is no longer valid, preventing unauthorized future requests.
     *
     * The user must be logged in before calling this method. Otherwise, it returns an error.
     *
     * Best Practice: Always log the user out after completing trading activity or on app exit.
     *
     * @param {Object} params - Parameters for logout.
     * @param {string} params.userId - Firstock user ID (same as used during login).
     *
     * @param {function} callBack - Callback function receiving `(error, result)`:
     *                              - `error`: Error message or `null` on success.
     *                              - `result`: Logout response object if successful, otherwise `null`.
     *
     * Security:
     * - After successful logout, the jKey/token becomes invalid.
     * - Any further API calls with the same token will be rejected.
     */
    logout(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data || {} }, (err, jKey) => {
                    // Handle null with default empty object
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`logout`, {
                            userId,
                            jKey,
                        })
                            .then((response) => {
                            const { data } = response;
                            const finished = (error) => {
                                if (error) {
                                    callBack(error, null);
                                    return;
                                }
                                else {
                                    callBack(null, data);
                                }
                            };
                            delete this.jsonObj[userId]; // Use this.jsonObj
                            (0, commonFunction_1.saveData)(Object.assign({}, this.jsonObj), "config.json", finished);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Fetches detailed profile and privilege information of the logged-in Firstock user.
     *
     * This method sends a POST request to the `/userDetails` endpoint to retrieve user-specific
     * account information including email, enabled exchanges, order types, and privilege level.
     * It first checks for valid login session data (jKey) before making the API call.
     *
     * @param {Object} params - Parameters for the request.
     * @param {string} params.userId - The Firstock user ID used during login.
     *
     * @param {function} callBack - Callback function that returns either an error or the result.
     * @param {Error|string|null} callBack.error - An error message if the request fails.
     * @param {UserDetailsResponse|null} callBack.result - The user details data if successful.
     *
     * Response includes:
     * - actid: Account ID (same as userId)
     * - email: Registered email address
     * - exchange: Array of enabled exchanges (e.g., NSE, BSE)
     * - orarr: Allowed order types (e.g., MKT, LMT)
     * - uprev: User privilege level (e.g., INVESTOR)
     * - userName: Full name of the user
     * - requestTime: Timestamp of the request
     *
     * Notes:
     * - If the user is not logged in or the session token is expired, an appropriate error is returned.
     * - Always ensure the session token (jKey) used is from the latest successful login.
     */
    userDetails(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`userDetails`, {
                            userId,
                            jKey,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Places a new trade order on the Firstock trading platform.
     *
     * This method sends a POST request to the `/placeOrder` endpoint using the provided parameters.
     * It supports market, limit, and stop-loss order types across supported exchanges like NSE, BSE, and NFO.
     *
     * @param {Object} params - Required order parameters.
     * @param {string} params.userId - Firstock user ID (same as used during login).
     * @param {string} params.exchange - Exchange to place order on (e.g., "NSE", "BSE", "NFO").
     * @param {string} params.retention - Order validity period ("DAY", "IOC").
     * @param {string} params.product - Product type ("C", "I", "M").
     * @param {string} params.priceType - Type of order ("MKT", "LMT", "SL-MKT", "SL-LMT").
     * @param {string} params.tradingSymbol - Instrument symbol (e.g., "IDEA-EQ", "NIFTY06MAR25C22500").
     * @param {string} params.transactionType - "B" (Buy) or "S" (Sell).
     * @param {string} params.price - Order price (0 for market orders).
     * @param {string} params.triggerPrice - Trigger price for stop-loss orders (0 for others).
     * @param {string} params.quantity - Quantity of shares or lots to trade.
     * @param {string} params.remarks - Optional order remark or note.
     *
     * @param {function} callBack - Callback function.
     * @param {Error|string|null} callBack.error - Error message, if any.
     * @param {OrderResponse|null} callBack.result - Response data containing the order details.
     *
     * Notes:
     * - Requires a valid session token (jKey), obtained during login.
     * - Returns `orderNumber` and `requestTime` on success.
     * - Handles various error conditions such as missing fields or invalid sessions.
     * - URL-encode special characters in trading symbols (e.g., use `L%26TFH-EQ` instead of `L&TFH-EQ`).
     */
    placeOrder(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        const payload = {
                            userId,
                            jKey,
                            exchange: params.exchange,
                            tradingSymbol: params.tradingSymbol,
                            quantity: params.quantity,
                            price: params.price,
                            product: params.product,
                            transactionType: params.transactionType,
                            priceType: params.priceType,
                            retention: params.retention,
                            remarks: params.remarks,
                            triggerPrice: params.triggerPrice,
                        };
                        if (params.mkt_protection !== undefined) {
                            payload.mkt_protection = params.mkt_protection;
                        }
                        axiosInterceptor
                            .post(`placeOrder`, payload)
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Places a new OCO (One-Cancels-the-Other) order on the Firstock trading platform.
     *
     * This method sends a POST request to the `/placeOcoOrder` endpoint using the
     * provided parameters for both order legs.
     *
     * @param {Object} params - OCO order parameters.
     * @param {string} params.userId - Firstock user ID (same as used during login).
     * @param {string} params.exchange - Exchange to place the order on (e.g., "NSE", "BSE").
     * @param {string} params.tradingSymbol - Instrument symbol (e.g., "VIKASECO-EQ").
     * @param {string} params.validity - Order validity type (e.g., "GTT").
     *
     * @param {Object} params.OrderParamsLeg1 - Parameters for the first OCO order leg.
     * @param {string} params.OrderParamsLeg1.transactionType - "B" (Buy) or "S" (Sell).
     * @param {string} params.OrderParamsLeg1.priceType - Order type (e.g., "MKT", "LMT", "SL-MKT", "SL-LMT").
     * @param {string} params.OrderParamsLeg1.product - Product type (e.g., "C", "I", "M").
     * @param {string} params.OrderParamsLeg1.triggerPrice - Trigger price for the first order leg.
     * @param {string} params.OrderParamsLeg1.quantity - Quantity of shares or lots to trade.
     * @param {string} params.OrderParamsLeg1.price - Order price for the first order leg.
     *
     * @param {Object} params.OrderParamsLeg2 - Parameters for the second OCO order leg.
     * @param {string} params.OrderParamsLeg2.transactionType - "B" (Buy) or "S" (Sell).
     * @param {string} params.OrderParamsLeg2.priceType - Order type (e.g., "MKT", "LMT", "SL-MKT", "SL-LMT").
     * @param {string} params.OrderParamsLeg2.product - Product type (e.g., "C", "I", "M").
     * @param {string} params.OrderParamsLeg2.triggerPrice - Trigger price for the second order leg.
     * @param {string} params.OrderParamsLeg2.quantity - Quantity of shares or lots to trade.
     * @param {string} params.OrderParamsLeg2.targetPrice - Target price for the second order leg.
     *
     * @param {function} callBack - Callback function.
     * @param {Error|string|null} callBack.error - Error message, if any.
     * @param {OrderResponse|null} callBack.result - Response data containing the order details.
     *
     * Notes:
     * - Requires a valid session token (jKey), obtained during login.
     * - The two order legs are submitted as part of a single OCO order request.
     * - On success, the response contains order details as defined by the API.
     * - Handles errors such as missing fields, invalid order parameters, or expired sessions.
     */
    placeOcoOrder(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        const payload = {
                            userId,
                            jKey,
                            exchange: params.exchange,
                            tradingSymbol: params.tradingSymbol,
                            validity: params.validity,
                            OrderParamsLeg1: params.OrderParamsLeg1,
                            OrderParamsLeg2: params.OrderParamsLeg2,
                        };
                        axiosInterceptor
                            .post(`placeOcoOrder`, payload)
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Modifies an existing OCO (One-Cancels-the-Other) order on the Firstock trading platform.
     *
     * This method sends a POST request to the `/modifyOcoOrder` endpoint using the
     * provided OCO ID and parameters for both order legs.
     *
     * @param {Object} params - OCO order modification parameters.
     * @param {string} params.userId - Firstock user ID (same as used during login).
     * @param {string} params.OCOid - Existing OCO order ID to modify.
     * @param {string} params.exchange - Exchange (e.g., "NSE", "BSE").
     * @param {string} params.tradingSymbol - Instrument symbol (e.g., "VIKASECO-EQ").
     *
     * @param {Object} params.OrderParamsLeg1 - Parameters for the first OCO order leg.
     * @param {string} params.OrderParamsLeg1.transactionType - "B" (Buy) or "S" (Sell).
     * @param {string} params.OrderParamsLeg1.priceType - Order type (e.g., "MKT", "LMT", "SL-MKT", "SL-LMT").
     * @param {string} params.OrderParamsLeg1.product - Product type (e.g., "C", "I", "M").
     * @param {string} params.OrderParamsLeg1.triggerPrice - Trigger price for the first leg.
     * @param {string} params.OrderParamsLeg1.quantity - Quantity of shares or lots to trade.
     * @param {string} params.OrderParamsLeg1.price - Order price for the first leg.
     *
     * @param {Object} params.OrderParamsLeg2 - Parameters for the second OCO order leg.
     * @param {string} params.OrderParamsLeg2.transactionType - "B" (Buy) or "S" (Sell).
     * @param {string} params.OrderParamsLeg2.priceType - Order type (e.g., "MKT", "LMT", "SL-MKT", "SL-LMT").
     * @param {string} params.OrderParamsLeg2.product - Product type (e.g., "C", "I", "M").
     * @param {string} params.OrderParamsLeg2.triggerPrice - Trigger price for the second leg.
     * @param {string} params.OrderParamsLeg2.quantity - Quantity of shares or lots to trade.
     * @param {string} params.OrderParamsLeg2.targetPrice - Target price for the second leg.
     *
     * @param {function} callBack - Callback function.
     * @param {Error|string|null} callBack.error - Error message, if any.
     * @param {Response|null} callBack.result - Response data containing the order details.
     *
     * Notes:
     * - Requires a valid session token (jKey), obtained during login.
     * - OCOid identifies the existing OCO order to modify.
     * - Both order legs are submitted in a single modification request.
     * - Handles errors such as invalid order parameters or expired sessions.
     */
    modifyOcoOrder(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        const payload = {
                            userId,
                            jKey,
                            OCOid: params.OCOid,
                            exchange: params.exchange,
                            tradingSymbol: params.tradingSymbol,
                            OrderParamsLeg1: params.OrderParamsLeg1,
                            OrderParamsLeg2: params.OrderParamsLeg2,
                        };
                        axiosInterceptor
                            .post("modifyOcoOrder", payload)
                            .then((response) => {
                            callBack(null, response.data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Modifies an existing OCO (One-Cancels-the-Other) order on the Firstock trading platform.
     *
     * This method sends a POST request to the `/cancelOcoOrder` endpoint using the
     * provided OCO ID and parameters for both order legs.
     *
     * @param {Object} params - OCO order modification parameters.
     * @param {string} params.userId - Firstock user ID (same as used during login).
     * @param {string} params.OCOid - Existing OCO order ID to cancel.
     *
     * @param {function} callBack - Callback function.
     * @param {Error|string|null} callBack.error - Error message, if any.
     * @param {Response|null} callBack.result - Response data containing the order details.
     *
     * Notes:
     * - Requires a valid session token (jKey), obtained during login.
     * - OCOid identifies the existing OCO order to cancel.
     * - Handles errors such as invalid order parameters or expired sessions.
     */
    cancelOcoOrder(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        const payload = {
                            userId,
                            jKey,
                            OCOid: params.OCOid,
                        };
                        axiosInterceptor
                            .post("cancelOcoOrder", payload)
                            .then((response) => {
                            callBack(null, response.data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Fetches the margin requirements for a prospective order on the Firstock trading platform.
     *
     * This API helps preview the required margin, available margin, cash balance, and potential warnings (e.g., insufficient funds)
     * before placing a live trade. It's recommended for risk checks and order feasibility validation.
     *
     * @param {Object} params - Required parameters for order margin calculation.
     * @param {string} params.userId - Firstock user ID (same as used during login).
     * @param {string} params.exchange - Exchange where the order is intended ("NSE", "BSE", "NFO", etc.).
     * @param {string} params.transactionType - "B" for Buy or "S" for Sell.
     * @param {string} params.product - Product type ("C", "M", "I").
     * @param {string} params.tradingSymbol - Instrument symbol (e.g., "IDEA-EQ", "NIFTY06MAR25C22500").
     * @param {string} params.quantity - Number of shares or lots.
     * @param {string} params.priceType - Order type ("MKT", "LMT", "SL-LMT", "SL-MKT").
     * @param {string} params.price - Order price (use "0" for market orders).
     *
     * @param {function} callBack - Callback function.
     * @param {Error|string|null} callBack.error - Error object or message, if any.
     * @param {OrderMarginResponse|null} callBack.result - Margin data including total cash, required margin, available margin, remarks, and timestamp.
     *
     * Notes:
     * - Requires a valid `jKey` (session token) obtained during login.
     * - The method returns key margin fields: `marginOnNewOrder`, `availableMargin`, `cash`, `remarks`, and `requestTime`.
     * - Use this to verify sufficient margin before attempting to place the order.
     * - `remarks` may include warnings such as "Insufficient Balance".
     * - Ensure that the selected product type is supported on the specified exchange.
     * - If `jKey` is missing or expired, the response will indicate session invalidation.
     */
    orderMargin(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`orderMargin`, {
                            userId,
                            actid: userId, // Added as per your code
                            jKey,
                            exchange: params.exchange,
                            tradingSymbol: params.tradingSymbol,
                            quantity: params.quantity,
                            price: params.price,
                            product: params.product,
                            transactionType: params.transactionType,
                            priceType: params.priceType,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Retrieves the list of all orders placed by the user, including open, filled, and rejected orders.
     *
     * This method sends a request to the Firstock Order Book API and returns a structured list of all orders
     * along with their details such as exchange, transaction type, quantity, price, status, rejection reasons, etc.
     *
     * Useful for real-time order tracking, trade reconciliation, and identifying rejected or pending trades.
     *
     * @param {Object} params - Required parameters for retrieving the order book.
     * @param {string} params.userId - Unique Firstock user ID (same as used during login).
     *
     * @param {function} callBack - Callback function.
     * @param {Error|string|null} callBack.error - Error object or message, if any.
     * @param {OrderBookResponse|null} callBack.result - Array of order details including order number, quantity, status, average price, and rejection reason.
     *
     * Notes:
     * - Requires a valid `jKey` (session token) obtained at login.
     * - Orders include both current and historical data such as `REJECTED`, `FILLED`, or `OPEN`.
     * - Each order record contains fields like `orderNumber`, `exchange`, `transactionType`, `quantity`, `priceType`, `status`, `remarks`, and `rejectReason`.
     * - Use this data for populating order history in user dashboards or triggering logic based on order state.
     * - If `jKey` is invalid or expired, response will indicate session expiration.
     * - Frequent polling should be rate-limited; consider WebSocket alternatives if available.
     */
    orderBook(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`orderBook`, {
                            userId,
                            jKey,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Cancels a previously placed order that has not yet been fully executed.
     *
     * This method interacts with the Firstock Cancel Order API to invalidate an active order. It is useful for
     * real-time risk management and preventing undesired executions when market conditions change or the user
     * decides to withdraw the order.
     *
     * @param {Object} params - Required parameters for cancelling an order.
     * @param {string} params.userId - Unique Firstock user ID (same as used during login).
     * @param {string} params.orderNumber - The unique identifier of the order to be cancelled.
     *
     * @param {function} callBack - Callback function to handle the response.
     * @param {Error|string|null} callBack.error - Error message or object, if the request fails.
     * @param {OrderResponse|null} callBack.result - Response data containing order cancellation status.
     *
     * Notes:
     * - Only orders in an “open” or “partially filled” state are eligible for cancellation.
     * - The session token (`jKey`) must be valid and active; otherwise, a re-login may be required.
     * - Responses include fields like `orderNumber`, `rejreason`, and `requestTime`.
     * - A failed cancellation may return reasons such as "order is not open to cancel".
     * - It's recommended to verify the final order status using the Order Book API after cancellation.
     */
    cancelOrder(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`cancelOrder`, {
                            userId,
                            jKey,
                            orderNumber: params.orderNumber,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Modifies an existing active order with updated parameters like price, quantity, or trigger price.
     *
     * This method interacts with the Firstock Modify Order API to alter a live order without canceling it.
     * It's useful for adapting orders in response to changing market conditions without losing order priority.
     *
     * @param {Object} params - Parameters required to modify an order.
     * @param {string} params.userId - Firstock user ID used during login.
     * @param {string} params.orderNumber - The order identifier to be modified.
     * @param {string} params.priceType - Order type ("MKT", "LMT", "SL-LMT", "SL-MKT").
     * @param {string} params.tradingSymbol - Trading symbol (e.g., "IDEA-EQ").
     * @param {string} [params.price] - Price for limit orders. Should be "0" for market orders.
     * @param {string} [params.quantity] - Number of shares/lots to modify.
     * @param {string} [params.triggerPrice] - Trigger price for SL orders. Optional for other types.
     * @param {string} [params.retention] - Optional order duration (e.g., "DAY", "IOC").
     * @param {string} [params.product] - Product type (e.g., "C", "M", "I").
     *
     * @param {function} callBack - Callback to handle response or error.
     * @param {Error|string|null} callBack.error - Error object or message if request fails.
     * @param {OrderResponse|null} callBack.result - Response data on successful order modification.
     *
     * Notes:
     * - Only open or partially filled orders can be modified.
     * - Session token (jKey) must be valid.
     * - Use consistent combinations of `priceType`, `price`, and `triggerPrice`.
     * - Invalid combinations or closed orders will cause the request to fail.
     * - Always verify status using the Order Book API after calling this method.
     */
    modifyOrder(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        const payload = {
                            userId,
                            jKey,
                            orderNumber: params.orderNumber,
                            quantity: params.quantity,
                            price: params.price,
                            product: params.product,
                            triggerPrice: params.triggerPrice,
                            tradingSymbol: params.tradingSymbol,
                            priceType: params.priceType,
                            retention: params.retention,
                        };
                        if (params.mkt_protection !== undefined) {
                            payload.mkt_protection = params.mkt_protection;
                        }
                        axiosInterceptor
                            .post(`modifyOrder`, payload)
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Fetches detailed history of a specific order including each step or fill event.
     *
     * This method provides a breakdown of an order's lifecycle such as status changes,
     * partial fills, rejection reasons, and timestamps for each transition.
     *
     * **Endpoint:** POST `/singleOrderHistory`
     * **URL:** https://api.firstock.in/V1/singleOrderHistory
     *
     * @param {SingleOrderHistoryParams} params - The order details required to fetch history.
     * @param {string} params.userId - Unique Firstock user ID (same as login).
     * @param {string} params.orderNumber - Unique identifier for the order to retrieve.
     *
     * @param {(error: Error | string | null, result: OrderResponse | null) => void} callBack - Callback function with either error or response.
     *
     * @returns {void}
     *
     * @example
     * firstock.singleOrderHistory(
     *   { userId: "AB1234", orderNumber: "24121300003425" },
     *   (err, result) => {
     *     if (err) console.error(err);
     *     else console.log(result);
     *   }
     * );
     */
    singleOrderHistory(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`singleOrderHistory`, {
                            userId,
                            jKey,
                            orderNumber: params.orderNumber,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Retrieves the trade history (executed orders) for a user account.
     *
     * Unlike the Order Book, which includes pending and partially filled orders, this method
     * returns only completed or partially executed trades, including fill details such as
     * price, quantity, and timestamps.
     *
     * **Endpoint:** POST `/tradeBook`
     * **URL:** https://api.firstock.in/V1/tradeBook
     *
     * @param {TradeBookParams} params - Parameters for fetching the trade book.
     * @param {string} params.userId - Unique Firstock user ID (used during login).
     *
     * @param {(error: Error | string | null, result: TradeBookResponse | null) => void} callBack - Callback function with error or trade data.
     *
     * @returns {void}
     *
     * @remarks
     * - Ensure `jKey` is valid (session token from login). An invalid or expired session will trigger an error.
     * - Useful for profit/loss calculations, compliance audits, and trade reconciliation.
     * - Typical failure reasons: invalid `userId`, expired session, or no trades found.
     */
    tradeBook(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`tradeBook`, {
                            userId,
                            jKey,
                            actid: userId,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Fetches the list of current open positions for the given user.
     *
     * This API provides detailed information about each open position such as:
     * - Buy/sell quantities and average prices for the day
     * - Net quantity and average price
     * - Unrealized mark-to-market (MTM) and realized profit/loss
     * - Exchange, product type, trading symbol, and more
     *
     * Common uses include:
     * - Real-time profit/loss tracking
     * - Position reconciliation with order/trade books
     * - Margin requirement assessment based on product type
     *
     * @param {PositionsBookParams} params - Parameters including userId (Firstock ID)
     * @param {(error: Error | string | null, result: PositionsBookResponse | null) => void} callBack - Callback to receive either error or response
     *
     * @returns {void}
     */
    positionBook(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`positionBook`, {
                            userId,
                            jKey,
                            actid: userId,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null); // Fixed to use handleError
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Converts the product type for an existing open position.
     *
     * Enables traders to change a position's product type (e.g., from MIS to CNC) without closing and reopening it.
     * This is useful for margin optimization or carrying over intraday positions.
     *
     * Benefits:
     * - Adjust strategy without exiting trades
     * - Free up or reallocate margin
     * - Avoid unnecessary brokerage or slippage
     *
     * Restrictions and considerations:
     * - Ensure jKey (session token) is valid
     * - Conversion may not be allowed after square-off time
     * - Check position size before attempting partial conversions
     * - Only supported symbols and product types are eligible
     *
     * @param {ProductConversionParams} params - Includes userId, tradingSymbol, exchange, quantity, product, and previousProduct
     * @param {(error: Error | string | null, result: ProductConversionResponse | null) => void} callBack - Callback that returns the conversion result or error
     *
     * @returns {void}
     */
    productConversion(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        // Prepare the request payload
                        const requestPayload = {
                            userId,
                            jKey,
                            exchange: params.exchange,
                            tradingSymbol: params.tradingSymbol,
                            quantity: params.quantity,
                            product: params.product,
                            previousProduct: params.previousProduct,
                        };
                        // Add msgFlag to payload if provided
                        if (params.msgFlag) {
                            requestPayload.msgFlag = params.msgFlag;
                        }
                        axiosInterceptor
                            .post(`productConversion`, requestPayload)
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Retrieves the user's holdings (portfolio) from Firstock.
     *
     * This method fetches a summary of securities held in the user's Demat account or portfolio.
     * Unlike the position book (which reflects intraday/open positions), holdings represent delivery-based investments.
     *
     * Key Features:
     * - Provides long-term investment details.
     * - Shows exchange and trading symbol for each holding.
     * - Useful for portfolio valuation and analysis.
     *
     * @param {HoldingsParams} params - Required parameters to fetch holdings.
     * @param {string} params.userId - Unique identifier of the user (same as login).
     * @param {string} [params.product] - Optional product type (e.g., CNC, MIS).
     * @param {(error: Error | string | null, result: HoldingsResponse | null) => void} callBack - Callback function with error or result.
     *
     * Endpoint: POST /holdings
     * Headers: { "Content-Type": "application/json" }
     *
     * Response:
     * - On success: { status: "success", message: "Fetched holdings", data: [...] }
     * - On error: Error string such as "INVALID_JKEY" or "No config data found"
     *
     * Notes:
     * - Requires a valid session (jKey). If the jKey is invalid or expired, prompt the user to log in again.
     */
    holdings(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`holdings`, Object.assign({ userId,
                            jKey }, (params.product && { product: params.product })))
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Calculates the margin required for placing a basket of orders in a single request.
     *
     * The Basket Margin API is used to compute the net margin impact of multiple orders, which is particularly useful
     * for complex strategies like spreads, options combinations, or simultaneous stock purchases.
     *
     * Key Features:
     * - Evaluates margin requirements for multiple trades together.
     * - Helps prevent partial order failures due to insufficient margin.
     * - Optimized for complex order execution.
     *
     * @param {Object} params - Basket margin request parameters.
     * @param {string} params.userId - Firstock user ID (same as used during login).
     * @param {string} params.exchange - Exchange code (e.g., "NSE", "BSE", "NFO").
     * @param {string} params.transactionType - "B" (Buy) or "S" (Sell) for the first order.
     * @param {string} params.product - Product type (e.g., "C", "M", "I").
     * @param {string} params.tradingSymbol - Trading symbol (e.g., "RELIANCE-EQ").
     * @param {string | number} params.quantity - Quantity of the first order.
     * @param {string} params.priceType - Price type (e.g., "MKT", "LMT").
     * @param {string | number} params.price - Price for the first order. Use "0" for market orders.
     * @param {Array<Object>} params.BasketList_Params - Additional orders in the basket.
     * @param {string} params.BasketList_Params[].exchange - Exchange code for each order.
     * @param {string} params.BasketList_Params[].transactionType - "B" or "S" for each order.
     * @param {string} params.BasketList_Params[].product - Product type for each order.
     * @param {string} params.BasketList_Params[].tradingSymbol - Symbol for each order.
     * @param {string | number} params.BasketList_Params[].quantity - Quantity for each order.
     * @param {string} params.BasketList_Params[].priceType - Price type for each order.
     * @param {string | number} params.BasketList_Params[].price - Price for each order.
     *
     * @param {(error: Error | string | null, result: any | null) => void} callBack - Callback with error or result.
     *
     * Response:
     * - status: "success" or "error"
     * - message: Description of result
     * - data: Contains fields like `BasketMargin`, `MarginOnNewOrder`, `PreviousMargin`, `TradedMargin`, and `Remarks`.
     *
     * Notes:
     * - Requires a valid `jKey` (session token).
     * - Combine this with the RMS Limits API to check available margin.
     * - Ensure all basket items are accurately populated to avoid miscalculations.
     *
     * Endpoint: POST /basketMargin
     * Content-Type: application/json
     */
    basketMargin(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`basketMargin`, {
                            userId,
                            jKey,
                            exchange: params.exchange,
                            transactionType: params.transactionType,
                            product: params.product,
                            tradingSymbol: params.tradingSymbol,
                            quantity: params.quantity,
                            priceType: params.priceType,
                            price: params.price,
                            BasketList_Params: params.BasketList_Params,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Fetches the real-time RMS limits for a user account.
     *
     * This API provides detailed information about a user's trading limits and margin utilization.
     * It helps in assessing available margin, broker collateral, cash balance, collateral values,
     * exposure used, and other key risk metrics.
     *
     * Key Use Cases:
     * - Check if the user has sufficient buying power before placing new trades.
     * - Monitor exposure, margin used, collateral, and available limits.
     * - Ensure session is valid using the jKey.
     *
     * @param {Object} params - The input parameters.
     * @param {string} params.userId - The Firstock user ID (used during login).
     *
     * @param {(error: Error | string | null, result: LimitsResponse | null) => void} callBack - Callback function
     * to handle the response. Returns either an error or a `LimitsResponse` object.
     *
     * Response Structure:
     * - status: "success" or "error"
     * - message: Description of the result
     * - data: Object containing:
     *   - availableMargin: Margin available for new orders
     *   - brkcollamt: Broker collateral amount
     *   - cash: Cash balance in the account
     *   - collateral: Value of pledged holdings
     *   - expo: Exposure margin used
     *   - marginused: Total margin used
     *   - payin: Incoming funds not yet cleared
     *   - peak_mar: Peak margin used in the session
     *   - premium: Option premium paid or received
     *   - span: SPAN margin used (for F&O)
     *   - requestTime: Timestamp of data retrieval
     *
     * Notes:
     * - Always ensure the session token (`jKey`) is valid.
     * - If jKey is invalid, prompt the user to re-authenticate.
     * - This API is essential for real-time risk and margin tracking.
     *
     * Endpoint: POST /limit
     * Headers: Content-Type: application/json
     */
    limit(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data || {} }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`limit`, {
                            userId,
                            jKey,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Fetches live market quotes for a given trading symbol on a specified exchange.
     *
     * This method retrieves real-time pricing and order book data such as last traded price,
     * day high/low, and best bid/ask levels. It is useful for market analysis and building
     * live trading interfaces.
     *
     * @param {GetQuotesParams} params - Request parameters including userId, exchange, and tradingSymbol.
     * @param {(error: Error | string | null, result: GetQuotesResponse | null) => void} callBack -
     *        Callback function that handles the response or error.
     *
     * @remarks
     * - Requires the user to be logged in with a valid session key (`jKey`).
     * - Calls the POST /getQuote endpoint.
     * - Parses and returns the latest quote data if successful.
     *
     * @example
     * firstock.getQuotes(
     *   {
     *     userId: 'AB1234',
     *     exchange: 'NSE',
     *     tradingSymbol: 'RELIANCE-EQ'
     *   },
     *   (error, result) => {
     *     if (error) {
     *       console.error('Quote Error:', error);
     *     } else {
     *       console.log('Quote Data:', result);
     *     }
     *   }
     * );
     */
    getQuote(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`getQuote`, {
                            userId,
                            jKey,
                            exchange: params.exchange,
                            tradingSymbol: params.tradingSymbol,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Fetches the Last Traded Price (LTP) for a given trading symbol on a specified exchange.
     *
     * This API provides a lightweight response containing the most recent traded price,
     * without full market depth. Ideal for simple UIs or price checks.
     *
     * @param {GetQuoteLTPParams} params - Request parameters including:
     * - `userId` (string): Unique Firstock user ID.
     * - `exchange` (string): Exchange name ("NSE", "BSE", "NFO", etc.).
     * - `tradingSymbol` (string): Trading symbol (e.g., "RELIANCE-EQ").
     *
     * @param {(error: Error | string | null, result: GetQuoteLTPResponse | null) => void} callBack -
     * Callback function invoked with the LTP response or error.
     *
     * @remarks
     * - Endpoint: `POST /getQuote/ltp`
     * - Requires valid session (`jKey`) from a successful login.
     * - Returns fields like company name, exchange, last traded price, and token.
     * - Useful for real-time updates, alerts, or minimal display dashboards.
     *
     * @returns {void}
     *
     */
    getQuoteltp(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`getQuote/ltp`, {
                            userId,
                            jKey,
                            exchange: params.exchange,
                            tradingSymbol: params.tradingSymbol,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Get Last Traded Prices (LTP) for multiple instruments.
     *
     * This method is used to retrieve the latest traded prices (LTP) for multiple stocks or derivatives
     * from Firstock's trading API. It is efficient for watchlists or dashboards where only price is required.
     *
     * **Endpoint:** POST `/getMultiQuotes/ltp`
     *
     * **Required Fields in `params`:**
     * - `userId` (string): Firstock user ID.
     * - `data` (Array<{ exchange: string, tradingSymbol: string }>): List of instruments to fetch LTP for.
     *
     * **Usage Notes:**
     * - Each item in `data` must have `exchange` (e.g., NSE, BSE) and `tradingSymbol`.
     * - A valid `jKey` (from login) is auto-fetched from local config.
     * - This is a lightweight alternative to the full quote API.
     *
     * **Example Data:**
     * ```ts
     * {
     *   userId: "AB1234",
     *   data: [
     *     { exchange: "NSE", tradingSymbol: "RELIANCE-EQ" },
     *     { exchange: "NFO", tradingSymbol: "NIFTY03APR25C23500" }
     *   ]
     * }
     * ```
     *
     * @param {GetMultiQuotesLTPParams} params - Parameters including userId and instrument list.
     * @param {(error: Error | string | null, result: GetMultiQuotesLTPResponse | null) => void} callBack - Callback with either error or result.
     *
     * @returns {void}
     */
    getMultiQuotesltp(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`getMultiQuotes/ltp`, {
                            userId,
                            jKey,
                            data: params.data,
                        })
                            .then((response) => {
                            callBack(null, response.data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Fetches detailed market quotes for multiple instruments (symbols) in a single API request.
     * This includes last traded price, best bid/ask levels, open interest, daily high/low/open/close prices, and more.
     *
     * @param {GetMultiQuotesParams} params - Parameters required for the API call.
     * @param {string} params.userId - Unique identifier for the Firstock user.
     * @param {Array<{ exchange: string, tradingSymbol: string }>} params.data - Array of exchange-symbol pairs for which quotes are to be retrieved.
     * @param {(error: Error | string | null, result: GetMultiQuotesResponse | null) => void} callBack - Callback function to handle the API response or error.
     *
     * @returns {void} - No return value; the result is returned via the callback.
     *
     * @example
     * getMultiQuotes(
     *   {
     *     userId: 'AB1234',
     *     data: [
     *       { exchange: 'NSE', tradingSymbol: 'RELIANCE-EQ' },
     *       { exchange: 'NFO', tradingSymbol: 'NIFTY28JUN29P39000' }
     *     ]
     *   },
     *   (err, result) => {
     *     if (err) {
     *       console.error(err);
     *     } else {
     *       console.log(result);
     *     }
     *   }
     * );
     */
    getMultiQuotes(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`getMultiQuotes`, {
                            userId,
                            jKey,
                            data: params.data,
                        })
                            .then((response) => {
                            callBack(null, response.data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Searches for tradable instruments (scrips) across multiple exchanges based on partial or full input text.
     *
     * This API is useful for autocompleting trading symbols in client applications.
     *
     * @param {SearchScriptsParams} params - Parameters for the search request.
     * @param {string} params.userId - Unique identifier for the Firstock user (same as used during login).
     * @param {string} params.stext - Partial or full text to search trading symbols (e.g., "ITC").
     *
     * @param {(error: Error | string | null, result: SearchScriptsResponse | null) => void} callBack -
     * Callback to handle the response or error.
     *
     * @returns {void} - Result is returned via the callback function.
     *
     * @example
     * searchScripts(
     *   {
     *     userId: 'AB1234',
     *     stext: 'ITC'
     *   },
     *   (err, result) => {
     *     if (err) {
     *       console.error('Error:', err);
     *     } else {
     *       console.log('Matched Scrips:', result?.data);
     *     }
     *   }
     * );
     */
    searchScrips(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`searchScrips`, {
                            userId,
                            jKey,
                            stext: params.stext,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Retrieves detailed security information about a trading symbol on a specific exchange.
     *
     * This API helps validate and fetch metadata like segment, instrument name, lot size, and token ID
     * before placing or managing trades (especially useful in derivatives trading).
     *
     * @param {GetSecurityInfoParams} params - Parameters for fetching security information.
     * @param {string} params.userId - Firstock user ID (used during login).
     * @param {string} params.exchange - Exchange name (e.g., "NSE", "BSE", "NFO").
     * @param {string} params.tradingSymbol - Symbol identifier (e.g., "IDEA-EQ", "NIFTY06MAR25C22500").
     *
     * @param {(error: Error | string | null, result: GetSecurityInfoResponse | null) => void} callBack -
     * Callback function to handle the response or error.
     *
     * @returns {void} - Result is returned via the callback.
     *
     * @example
     * getSecurityInfo(
     *   {
     *     userId: "AB1234",
     *     exchange: "NSE",
     *     tradingSymbol: "NIFTY"
     *   },
     *   (err, result) => {
     *     if (err) {
     *       console.error("Security Info Error:", err);
     *     } else {
     *       console.log("Security Info:", result?.data);
     *     }
     *   }
     * );
     */
    securityInfo(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`securityInfo`, {
                            userId,
                            jKey,
                            exchange: params.exchange,
                            tradingSymbol: params.tradingSymbol,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Fetches the list of major stock market indices from the Firstock API.
     *
     * This method is useful for retrieving a consolidated list of index tokens and trading symbols
     * (such as NIFTY50, BANKNIFTY, SENSEX, etc.). These identifiers can then be used for quote-related APIs.
     *
     * The user must be logged in before calling this method (a valid `jKey` is required).
     *
     * @param {Object} params - Parameters required to fetch the index list.
     * @param {string} params.userId - Your Firstock user ID (must be the same as used during login).
     * @param {string} params.exchange - Exchange from which to fetch index list (e.g., "NSE" or "BSE").
     *
     * @param {function} callBack - A callback function receiving `(error, result)`.
     *                              On success, `result` contains an array of index objects:
     *                              - `exchange`: The exchange code (e.g., "NSE")
     *                              - `token`: Numeric identifier for the index
     *                              - `tradingSymbol`: Usable symbol for quote APIs
     *                              - `symbol`: Abbreviated symbol
     *                              - `idxname`: Descriptive name like "NIFTY 50", "BANKNIFTY", etc.
     *
     * @returns {void}
     */
    indexList(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`indexList`, {
                            userId,
                            jKey,
                            exchange: params.exchange,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Fetches available expiry dates for a given trading symbol on the specified exchange.
     *
     * Useful for retrieving valid expiry dates for derivatives (Futures & Options) contracts.
     * A valid session (jKey) is required before calling this method.
     *
     * @param {Object} params - Parameters for the API call.
     * @param {string} params.userId - The Firstock user ID (must match the login session).
     * @param {string} params.exchange - The exchange code (e.g., "NSE", "NFO").
     * @param {string} params.tradingSymbol - The trading symbol (e.g., "NIFTY").
     *
     * @param {function} callBack - Callback function with `(error, result)` arguments.
     *                              On success, result contains an array of expiry dates.
     */
    getExpiry(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`getExpiry`, {
                            userId,
                            jKey,
                            exchange: params.exchange,
                            tradingSymbol: params.tradingSymbol,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Calculates total brokerage charges, taxes, and final costs for a given trade.
     *
     * This API helps estimate the net cost or profitability of a trade before execution.
     * It supports equity and derivatives markets and provides a breakdown of all applicable charges.
     *
     * Requires a valid login session (jKey). Ideal for use before placing or simulating trades.
     *
     * @param {Object} params - Parameters required for brokerage calculation.
     * @param {string} params.userId - The Firstock user ID (must match logged-in session).
     * @param {string} params.exchange - The exchange where the order is placed (e.g., "NSE", "NFO").
     * @param {string} params.tradingSymbol - The symbol of the instrument (e.g., "RELIANCE27FEB25F").
     * @param {string} params.transactionType - The order side: "B" (Buy) or "S" (Sell).
     * @param {string} params.Product - The product type: e.g., "M", "C", "I".
     * @param {string|number} params.quantity - Quantity of the instrument to trade.
     * @param {string|number} params.price - Price at which the order is to be placed.
     * @param {string|number} params.strike_price - Applicable strike price (mandatory for F&O instruments).
     * @param {string} params.inst_name - Instrument name, such as FUTSTK, OPTIDX, etc. (required for derivatives).
     * @param {string|number} params.lot_size - Lot size of the instrument (required for derivatives).
     *
     * @param {function} callBack - Callback function with signature `(error, result)`.
     *                              On success, result contains detailed brokerage information.
     */
    brokerageCalculator(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`brokerageCalculator`, {
                            userId,
                            jKey,
                            exchange: params.exchange,
                            tradingSymbol: params.tradingSymbol,
                            transactionType: params.transactionType,
                            Product: params.Product,
                            quantity: params.quantity,
                            price: params.price,
                            strike_price: params.strike_price,
                            inst_name: params.inst_name,
                            lot_size: params.lot_size,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Retrieves holdings details for a user from the Firstock API.
     *
     * This method sends a request to the Firstock holdingsDetails endpoint using the provided
     * user ID and session token (jKey) retrieved from config.json. The response contains the user's holdings information.
     *
     * @param {Object} params - Holdings parameters.
     * @param {string} params.userId - Firstock user ID (e.g., SU2707).
     * @param {function} callBack - Callback with `(error, result)`:
     * - `error`: Error object if the request fails.
     * - `result`: Parsed response containing holdings information if successful.
     */
    getHoldingsDetails({ userId }, callBack) {
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                const errorMessage = err instanceof Error ? err.message : err;
                callBack(new Error((0, commonFunction_1.errorMessageMapping)({ message: errorMessage })), null);
            }
            else if (data) {
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(new Error(err), null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post("holdingsDetails", {
                            userId,
                            jKey,
                        })
                            .then((response) => {
                            const { data } = response;
                            this.userId = userId;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack(new Error("No jKey found for userId in config.json"), null);
                    }
                });
            }
            else {
                callBack(new Error("No config data found"), null);
            }
        });
    }
    // WebSocket methods
    /**
     * Initializes a WebSocket connection to Firstock for real-time market data streaming.
     *
     * @param {string} userId - The user ID for authentication.
     * @param {FirstockWebSocket} model - WebSocket model containing tokens and subscriptions.
     * @param {Config} [config] - Optional configuration for WebSocket connection.
     * @returns {Promise<[WebSocket | null, { error: { message: string } } | null]>}
     *          A promise that resolves to a tuple containing the WebSocket instance (or null on error)
     *          and an error object (or null on success).
     */
    initializeWebsockets(userId, model, config) {
        return __awaiter(this, void 0, void 0, function* () {
            const finalConfig = Object.assign({ scheme: "wss", host: "socket.firstock.in/V2", path: "/ws", source: "developer-api", accept_encoding: "gzip, deflate, br", accept_language: "en-US,en;q=0.9", origin: "https://firstock.in", max_websocket_connection_retries: 3, time_interval: 5 }, config);
            const [baseUrl, headers, err] = (0, websocket_functions_1.getUrlAndHeaderData)(userId, finalConfig);
            if (err) {
                return [null, { error: { message: err.message } }];
            }
            try {
                const ws = new ws_1.default(baseUrl, { headers });
                yield new Promise((resolve, reject) => {
                    const timeout = setTimeout(() => {
                        reject(new Error("Connection timeout"));
                    }, 10000);
                    ws.once("open", () => {
                        clearTimeout(timeout);
                        resolve();
                    });
                    ws.once("error", (error) => {
                        clearTimeout(timeout);
                        reject(error);
                    });
                });
                yield websocket_functions_1.connections.addConnection(ws);
                const msg = yield new Promise((resolve, reject) => {
                    const timeout = setTimeout(() => {
                        reject(new Error("Authentication timeout"));
                    }, 5000);
                    ws.once("message", (data) => {
                        clearTimeout(timeout);
                        resolve(data.toString());
                    });
                    ws.once("error", (error) => {
                        clearTimeout(timeout);
                        reject(error);
                    });
                });
                if (msg.includes("Authentication successful")) {
                    yield new Promise((resolve) => setTimeout(resolve, 500));
                    const modelDict = model.toDict();
                    (0, websocket_functions_1.readMessage)(userId, ws, modelDict, finalConfig);
                    yield new Promise((resolve) => setTimeout(resolve, 500));
                    if (model.tokens && model.tokens.length > 0) {
                        const subscribeErr = yield (0, websocket_functions_1.subscribe)(ws, model.tokens);
                        if (subscribeErr) {
                        }
                    }
                    if (model.option_greeks_tokens &&
                        model.option_greeks_tokens.length > 0) {
                        const subscribeErr = yield (0, websocket_functions_1.subscribeOptionGreeks)(ws, model.option_greeks_tokens);
                        if (subscribeErr) {
                        }
                    }
                    return [ws, null];
                }
                else if (msg.includes("Maximum sessions limit")) {
                    yield websocket_functions_1.connections.deleteConnection(ws);
                    return [null, { error: { message: msg } }];
                }
                else {
                    yield websocket_functions_1.connections.deleteConnection(ws);
                    return [
                        null,
                        { error: { message: `Unexpected authentication response: ${msg}` } },
                    ];
                }
            }
            catch (e) {
                return [null, { error: { message: e.message } }];
            }
        });
    }
    /**
     * Closes an active WebSocket connection.
     *
     * @param {WebSocket | null} ws - The WebSocket instance to close.
     * @returns {Promise<{ error: { message: string } } | null>}
     *          A promise that resolves to an error object if closure fails, or null on success.
     */
    closeWebsocket(ws) {
        return __awaiter(this, void 0, void 0, function* () {
            if (ws === null) {
                return {
                    error: {
                        message: "Connection does not exist",
                    },
                };
            }
            if (yield websocket_functions_1.connections.checkIfConnectionExists(ws)) {
                try {
                    ws.close();
                    yield websocket_functions_1.connections.deleteConnection(ws);
                    return null;
                }
                catch (e) {
                    const errorMsg = e.message.toLowerCase();
                    if (!errorMsg.includes("closed")) {
                        return {
                            error: {
                                message: e.message,
                            },
                        };
                    }
                    else {
                        yield websocket_functions_1.connections.deleteConnection(ws);
                        return null;
                    }
                }
            }
            else {
                return {
                    error: {
                        message: "Connection does not exist",
                    },
                };
            }
        });
    }
    /**
     * Subscribes to market data for specified tokens.
     *
     * @param {WebSocket | null} ws - The WebSocket instance.
     * @param {string[]} tokens - Array of token strings to subscribe to.
     * @returns {Promise<{ error: { message: string } } | null>}
     *          A promise that resolves to an error object on failure, or null on success.
     */
    subscribe(ws, tokens) {
        return __awaiter(this, void 0, void 0, function* () {
            if (ws === null) {
                return {
                    error: {
                        message: "Connection does not exist",
                    },
                };
            }
            return (0, websocket_functions_1.subscribe)(ws, tokens);
        });
    }
    /**
     * Unsubscribes from market data for specified tokens.
     *
     * @param {WebSocket | null} ws - The WebSocket instance.
     * @param {string[]} tokens - Array of token strings to unsubscribe from.
     * @returns {Promise<{ error: { message: string } } | null>}
     *          A promise that resolves to an error object on failure, or null on success.
     */
    unsubscribe(ws, tokens) {
        return __awaiter(this, void 0, void 0, function* () {
            if (ws === null) {
                return {
                    error: {
                        message: "Connection does not exist",
                    },
                };
            }
            return (0, websocket_functions_1.unsubscribe)(ws, tokens);
        });
    }
    /**
     * Subscribes to option Greeks data for specified tokens.
     *
     * @param {WebSocket | null} ws - The WebSocket instance.
     * @param {string[]} tokens - Array of option token strings to subscribe to.
     * @returns {Promise<{ error: { message: string } } | null>}
     *          A promise that resolves to an error object on failure, or null on success.
     */
    subscribeOptionGreeks(ws, tokens) {
        return __awaiter(this, void 0, void 0, function* () {
            if (ws === null) {
                return {
                    error: {
                        message: "Connection does not exist",
                    },
                };
            }
            return (0, websocket_functions_1.subscribeOptionGreeks)(ws, tokens);
        });
    }
    /**
     * Unsubscribes from option Greeks data for specified tokens.
     *
     * @param {WebSocket | null} ws - The WebSocket instance.
     * @param {string[]} tokens - Array of option token strings to unsubscribe from.
     * @returns {Promise<{ error: { message: string } } | null>}
     *          A promise that resolves to an error object on failure, or null on success.
     */
    unsubscribeOptionGreeks(ws, tokens) {
        return __awaiter(this, void 0, void 0, function* () {
            if (ws === null) {
                return {
                    error: {
                        message: "Connection does not exist",
                    },
                };
            }
            return (0, websocket_functions_1.unsubscribeOptionGreeks)(ws, tokens);
        });
    }
    /**
     * Retrieves fundamental data for a security including company profile, financial ratios, and performance metrics.
     *
     * This method fetches comprehensive fundamental analysis data such as market cap, ROE, P/E ratios,
     * profit growth, debt ratios, and historical EPS/book value data for the specified security.
     *
     * @param {Object} params - Fundamental data request parameters.
     * @param {string} params.userId - Firstock user ID.
     * @param {string} params.exchange - Exchange code (e.g., "NSE", "BSE").
     * @param {string} params.tradingSymbol - Trading symbol of the security (e.g., "RELIANCE-EQ").
     *
     * @param {function} callBack - Callback with `(error, result)`:
     * - `error`: Error object if request fails.
     * - `result`: Object containing fundamental data including:
     *   - mcap: Market capitalization
     *   - company_profile: Company details and business description
     *   - isin_code: ISIN identifier
     *   - roe: Return on Equity
     *   - index_mapped: List of indices the stock is part of
     *   - calculations: Financial metrics including EPS, OPM, P/E, P/B ratios, growth rates, etc.
     */
    getFundamentals(_a, callBack) {
        var { userId, exchange, tradingSymbol } = _a, otherParams = __rest(_a, ["userId", "exchange", "tradingSymbol"]);
        (0, commonFunction_1.readData)((err, jsonData) => {
            var _a;
            if (err) {
                callBack(err instanceof Error ? err : new Error(err), null);
                return;
            }
            const jKey = ((_a = jsonData === null || jsonData === void 0 ? void 0 : jsonData[userId]) === null || _a === void 0 ? void 0 : _a.jKey) || this.token;
            if (!jKey) {
                callBack(new Error("Authentication token not found. Please login first."), null);
                return;
            }
            axiosInterceptor
                .post("getFundamentals", Object.assign({ userId,
                jKey,
                exchange,
                tradingSymbol }, otherParams))
                .then((response) => {
                callBack(null, response.data);
            })
                .catch((error) => {
                callBack((0, commonFunction_1.handleError)(error), null);
            });
        });
    }
    /**
     * Places an After Market Order (AMO) on the Firstock trading platform.
     *
     * @param {Object} params - Required order parameters.
     * @param {string} params.userId - Firstock user ID.
     * @param {string} params.exchange - Exchange (e.g., "NSE", "BSE", "NFO").
     * @param {string} params.retention - Order validity ("DAY", "IOC").
     * @param {string} params.product - Product type ("C", "I", "M").
     * @param {string} params.priceType - Order type ("MKT", "LMT", "SL-MKT", "SL-LMT").
     * @param {string} params.tradingSymbol - Instrument symbol (e.g., "IDEA-EQ").
     * @param {string} params.transactionType - "B" (Buy) or "S" (Sell).
     * @param {string} params.price - Order price (0 for market orders).
     * @param {string} params.triggerPrice - Trigger price for stop-loss orders (0 for others).
     * @param {string} params.quantity - Quantity of shares or lots.
     * @param {string} params.remarks - Optional order remark.
     *
     * @param {function} callBack - Callback function.
     * @param {Error|string|null} callBack.error - Error message, if any.
     * @param {Response|null} callBack.result - Response data containing order details.
     */
    placeAMO(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        const payload = {
                            userId,
                            jKey,
                            exchange: params.exchange,
                            tradingSymbol: params.tradingSymbol,
                            quantity: params.quantity,
                            price: params.price,
                            product: params.product,
                            transactionType: params.transactionType,
                            priceType: params.priceType,
                            retention: params.retention,
                            remarks: params.remarks,
                            triggerPrice: params.triggerPrice,
                        };
                        if (params.mkt_protection !== undefined) {
                            payload.mkt_protection = params.mkt_protection;
                        }
                        axiosInterceptor
                            .post(`placeAMO`, payload)
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Modifies an existing After Market Order (AMO) on the Firstock trading platform.
     *
     * @param {Object} params - Required order parameters.
     * @param {string} params.userId - Firstock user ID.
     * @param {string} params.orderNumber - The order number to modify.
     * @param {string} params.exchange - Exchange (e.g., "NSE", "BSE", "NFO").
     * @param {string} params.tradingSymbol - Instrument symbol (e.g., "IDEA-EQ").
     * @param {string} params.quantity - Updated quantity.
     * @param {string} params.price - Updated price.
     * @param {string} params.priceType - Order type ("MKT", "LMT", "SL-MKT", "SL-LMT").
     * @param {string} params.product - Product type ("C", "I", "M").
     * @param {string} params.transactionType - "B" (Buy) or "S" (Sell).
     * @param {string} params.retention - Order validity ("DAY", "IOC").
     * @param {string} params.triggerPrice - Updated trigger price.
     *
     * @param {function} callBack - Callback function.
     * @param {Error|string|null} callBack.error - Error message, if any.
     * @param {Response|null} callBack.result - Response data containing modified order details.
     */
    modifyAMO(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        const payload = {
                            userId,
                            jKey,
                            orderNumber: params.orderNumber,
                            quantity: params.quantity,
                            price: params.price,
                            priceType: params.priceType,
                            product: params.product,
                            triggerPrice: params.triggerPrice,
                        };
                        if (params.mkt_protection !== undefined) {
                            payload.mkt_protection = params.mkt_protection;
                        }
                        axiosInterceptor
                            .post(`modifyAMO`, payload)
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Fetches option chain data with Greeks for a given symbol and expiry.
     *
     * @param {Object} params - Required parameters.
     * @param {string} params.userId - Firstock user ID.
     * @param {string} params.exchange - Exchange (e.g., "NFO").
     * @param {string} params.symbol - Underlying symbol (e.g., "NIFTY", "BANKNIFTY").
     * @param {string} params.expiry - Expiry date in format "17MAR26".
     * @param {string} params.count - Number of strikes above and below ATM (e.g., "10").
     * @param {string} params.strikePrice - ATM strike price (e.g., "25500").
     *
     * @param {function} callBack - Callback function.
     * @param {Error|string|null} callBack.error - Error message, if any.
     * @param {Response|null} callBack.result - Response data containing option chain with Greeks.
     */
    optionChainGreeks(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`optionChainGreeks`, {
                            userId,
                            jKey,
                            exchange: params.exchange,
                            symbol: params.symbol,
                            expiry: params.expiry,
                            count: params.count,
                            strikePrice: params.strikePrice,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    placeGTTOrder(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`placeGttOrder`, Object.assign(Object.assign({ userId,
                            jKey, tradingSymbol: params.tradingSymbol, exchange: params.exchange, validity: params.validity, value: params.value }, (params.remarks && { remarks: params.remarks })), { OrderParams: params.OrderParams }))
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    modifyGTTOrder(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`modifyGttOrder`, Object.assign(Object.assign({ userId,
                            jKey, GTTid: params.GTTid, tradingSymbol: params.tradingSymbol, exchange: params.exchange, validity: params.validity }, (params.remarks && { remarks: params.remarks })), { OrderParams: params.OrderParams }))
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    getGTTOrders(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`GttOrderBook`, {
                            userId,
                            jKey,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    cancelGTTOrder(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`cancelGttOrder`, {
                            userId,
                            jKey,
                            GTTid: params.GTTid,
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Places a basket order with multiple legs on the Firstock trading platform.
     *
     * @param {Object} params - Required parameters.
     * @param {string} params.userId - Firstock user ID.
     * @param {BasketOrderLeg[]} params.legs - Array of order legs.
     * @param {string} params.legs[].exchange - Exchange (e.g., "NFO", "NSE").
     * @param {string} params.legs[].retention - Order validity ("DAY", "IOC").
     * @param {string} params.legs[].product - Product type ("C", "I", "M").
     * @param {string} params.legs[].priceType - Order type ("MKT", "LMT", "SL-MKT", "SL-LMT").
     * @param {string} params.legs[].tradingSymbol - Instrument symbol.
     * @param {string} params.legs[].transactionType - "B" (Buy) or "S" (Sell).
     * @param {string} params.legs[].price - Order price.
     * @param {string} params.legs[].triggerPrice - Trigger price.
     * @param {string} params.legs[].quantity - Quantity of shares or lots.
     * @param {string} params.legs[].remarks - Optional remark.
     * @param {string} [params.legs[].mkt_protection] - Optional market protection flag.
     *
     * @param {function} callBack - Callback function.
     * @param {Error|string|null} callBack.error - Error message, if any.
     * @param {Response|null} callBack.result - Response data.
     */
    basketOrder(params, callBack) {
        const currentUserId = params.userId;
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                const userId = currentUserId;
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        axiosInterceptor
                            .post(`basketOrder`, {
                            userId,
                            jKey,
                            legs: params.legs,
                        }, {
                            headers: {
                                Authorization: `Bearer ${jKey}`,
                            },
                        })
                            .then((response) => {
                            const { data } = response;
                            callBack(null, data);
                        })
                            .catch((error) => {
                            callBack((0, commonFunction_1.handleError)(error), null);
                        });
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Retrieves the combined holdings for the authenticated user across exchanges/segments.
     *
     * This method reads the stored session token (jKey) for the given userId from the local
     * config file, then sends a request to Firstock's combinedHoldings endpoint.
     *
     * @param {Object} params - Request parameters.
     * @param {string} params.userId - Firstock user ID (e.g., AB1234).
     *
     * @param {function} callBack - Callback with `(error, result)`:
     * - `error`: Error object if the request fails or the user is not logged in.
     * - `result`: Parsed response containing combined holdings data if successful.
     */
    combinedHoldings({ userId }, callBack) {
        (0, commonFunction_1.readData)((err, jsonData) => {
            if (err) {
                callBack(err instanceof Error ? err : new Error(err), null);
                return;
            }
            if (!jsonData || !jsonData[userId]) {
                callBack(new Error("User not logged in"), null);
                return;
            }
            const jKey = jsonData[userId].jKey;
            axiosInterceptor
                .post(`combinedHoldings`, {
                userId,
                jKey,
            })
                .then((response) => {
                callBack(null, response.data);
            })
                .catch((error) => {
                callBack((0, commonFunction_1.handleError)(error), null);
            });
        });
    }
    // ---------------------------------------------------------------------------
    // Reports
    //
    // Each report allows one request per minute and 8 per day (IST) per user, so
    // failed requests are not retried. On failure, `error` is the API's response
    // body: { status, code, name, error: { field, message } }.
    // ---------------------------------------------------------------------------
    postReport(path, userId, body, callBack) {
        (0, commonFunction_1.readData)((err, data) => {
            if (err) {
                callBack((0, commonFunction_1.errorMessageMapping)({
                    message: err instanceof Error ? err.message : err,
                }), null);
            }
            else if (data) {
                (0, commonFunction_1.checkifUserLoggedIn)({ userId, jsonData: data }, (err, jKey) => {
                    if (err) {
                        callBack(err, null);
                    }
                    else if (jKey) {
                        // Fields left undefined are dropped from the JSON body,
                        // so the API applies its own defaults.
                        axiosInterceptor
                            .post(`reports/${path}`, Object.assign({ userId, jKey }, body))
                            .then((response) => callBack(null, response.data), (error) => callBack((0, commonFunction_1.handleError)(error), null));
                    }
                    else {
                        callBack("No jKey found", null);
                    }
                });
            }
            else {
                callBack("No config data found", null);
            }
        });
    }
    /**
     * Trade summary for the financial year as of a date: total, pie chart parts and fields.
     *
     * POST /reports/accountSummary
     */
    accountSummary(params, callBack) {
        this.postReport("accountSummary", params.userId, {
            date: params.date,
        }, callBack);
    }
    /**
     * Financial summary on a date as a list of named values, such as the ledger balance.
     *
     * POST /reports/finSummary
     */
    financialSummary(params, callBack) {
        this.postReport("finSummary", params.userId, {
            date: params.date,
        }, callBack);
    }
    /**
     * Ledger entries between two dates, with debit, credit and running balance.
     * segment is case sensitive: "ALL" (default), "CM" or "FO".
     *
     * POST /reports/ledger
     */
    ledger(params, callBack) {
        this.postReport("ledger", params.userId, {
            fromDate: params.fromDate,
            toDate: params.toDate,
            dateType: params.dateType,
            includeMargin: params.includeMargin,
            segment: params.segment,
        }, callBack);
    }
    /**
     * Executed trades between two dates. For the order trade book, use tradeBook().
     * segment is case sensitive: "All" (default), "CM" or "FO".
     *
     * POST /reports/tradeBook
     */
    reportTradeBook(params, callBack) {
        this.postReport("tradeBook", params.userId, {
            fromDate: params.fromDate,
            toDate: params.toDate,
            segment: params.segment,
        }, callBack);
    }
    /**
     * Holdings as of a date, split by demat, T1 and beneficiary quantity.
     *
     * POST /reports/holdingStatement
     */
    holdingStatement(params, callBack) {
        this.postReport("holdingStatement", params.userId, {
            date: params.date,
        }, callBack);
    }
    /**
     * Open derivative (FO) positions as of a date.
     *
     * POST /reports/positionStatement
     */
    positionStatement(params, callBack) {
        this.postReport("positionStatement", params.userId, {
            date: params.date,
        }, callBack);
    }
    /**
     * Profit and loss statement between two dates.
     * segment defaults to "CM" and type to "absolute".
     *
     * POST /reports/profitLoss
     */
    profitLoss(params, callBack) {
        this.postReport("profitLoss", params.userId, {
            fromDate: params.fromDate,
            toDate: params.toDate,
            segment: params.segment,
            type: params.type,
        }, callBack);
    }
    /**
     * Matched trades with intraday, short term and long term profit for tax filing.
     * segment defaults to "CM".
     *
     * POST /reports/taxProfitLoss
     */
    taxProfitLoss(params, callBack) {
        this.postReport("taxProfitLoss", params.userId, {
            fromDate: params.fromDate,
            toDate: params.toDate,
            segment: params.segment,
        }, callBack);
    }
    /**
     * Balances, receipts, payments, charges and trades for one financial year.
     *
     * POST /reports/globalReport
     */
    globalReport(params, callBack) {
        this.postReport("globalReport", params.userId, {
            finYearStart: params.finYearStart,
            finYearEnd: params.finYearEnd,
        }, callBack);
    }
    /**
     * Dividends for the holdings in a financial year.
     *
     * POST /reports/dividends
     */
    dividends(params, callBack) {
        this.postReport("dividends", params.userId, {
            finYearStart: params.finYearStart,
            finYearEnd: params.finYearEnd,
        }, callBack);
    }
    /**
     * Contract notes between two dates, one page at a time (up to 100 per page).
     *
     * POST /reports/contractNotes
     */
    contractNotes(params, callBack) {
        this.postReport("contractNotes", params.userId, {
            fromDate: params.fromDate,
            toDate: params.toDate,
            page: params.page,
            limit: params.limit,
            sortBy: params.sortBy,
            sortOrder: params.sortOrder,
        }, callBack);
    }
    /**
     * Download link for a contract note. Pass a documentName from contractNotes().
     *
     * POST /reports/contractNotes/download
     */
    contractNoteDownload(params, callBack) {
        this.postReport("contractNotes/download", params.userId, {
            documentName: params.documentName,
        }, callBack);
    }
    /**
     * Trades added from outside Firstock.
     *
     * POST /reports/externalLedger
     */
    externalLedger(params, callBack) {
        this.postReport("externalLedger", params.userId, {
            fromDate: params.fromDate,
            toDate: params.toDate,
        }, callBack);
    }
    /**
     * Adds one external trade. Sending the same request twice may record it twice.
     * On CHANGE_NOT_CONFIRMED, check externalLedger() before trying again.
     *
     * POST /reports/externalLedger/add
     */
    addExternalTrade(params, callBack) {
        this.postReport("externalLedger/add", params.userId, {
            isin: params.isin,
            date: params.date,
            quantity: params.quantity,
            rate: params.rate,
            tradeType: params.tradeType,
            buySell: params.buySell,
        }, callBack);
    }
    /**
     * Deletes one external trade. Send the same values that were used to add it.
     * On CHANGE_NOT_CONFIRMED, check externalLedger() before trying again.
     *
     * POST /reports/externalLedger/delete
     */
    deleteExternalTrade(params, callBack) {
        this.postReport("externalLedger/delete", params.userId, {
            isin: params.isin,
            date: params.date,
            quantity: params.quantity,
            rate: params.rate,
            tradeType: params.tradeType,
            buySell: params.buySell,
        }, callBack);
    }
}
exports.Firstock = Firstock;
