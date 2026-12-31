import {
  ReportCallback,
  ContractNoteDownloadParams,
  ContractNotesParams,
  ExternalTradeParams,
  LedgerParams,
  ProfitLossParams,
  ReportDateParams,
  ReportFinYearParams,
  ReportPeriodParams,
  ReportTradeBookParams,
  TaxProfitLossParams,
} from "../shared/reportTypes";

interface Response {
  data: {
    [key: string]: any;
  };
}

interface LoginParams {
  userId: string;
  password: string;
  TOTP: string;
  vendorCode: string;
  apiKey: string;
  [key: string]: any;
}

interface ConfigData {
  [key: string]: {
    jKey: string;
  };
}

interface PlaceOrderParams {
  userId: string;
  exchange: string;
  tradingSymbol: string;
  quantity: string | number;
  price: string | number;
  product: string;
  transactionType: string;
  priceType: string;
  retention: string;
  remarks: string;
  triggerPrice: string;
  mkt_protection?: string | number;
  [key: string]: any;
}

interface CancelOrderParams {
  userId: string;
  orderNumber: string;
  [key: string]: any;
}

interface ModifyOrderParams {
  userId: string;
  orderNumber: string;
  price: string | number;
  quantity: string | number;
  triggerPrice: string | number;
  tradingSymbol: string;
  exchange: string;
  priceType: string;
  product: string;
  retention: string;
  mkt_protection?: string | number;
  [key: string]: any;
}

interface BasketItem {
  exchange: string;
  transactionType: string;
  product: string;
  tradingSymbol: string;
  quantity: string | number;
  priceType: string;
  price: string | number;
  [key: string]: any;
}

interface BasketMarginParams {
  userId: string;
  BasketList_Params: BasketItem[];
  [key: string]: any;
}

interface SingleOrderHistoryParams {
  userId: string;
  orderNumber: string;
  [key: string]: any;
}

interface UserDetailsParams {
  userId: string;
  [key: string]: any;
}

interface OrderMarginParams {
  userId: string;
  exchange: string;
  tradingSymbol: string;
  quantity: string | number;
  price: string | number;
  product: string;
  transactionType: string;
  priceType: string;
  [key: string]: any;
}

interface ProductConversionParams {
  userId: string;
  exchange: string;
  tradingSymbol: string;
  quantity: string | number;
  product: string;
  previousProduct: string;
  transactionType?: string;
  positionType?: string;
  msgFlag?: string; 
  [key: string]: any;
}

interface OrderBookParams {
  userId: string;
  [key: string]: any;
}

interface TradeBookParams {
  userId: string;
  [key: string]: any;
}

interface PositionsBookParams {
  userId: string;
  [key: string]: any;
}

interface MultiQuoteItem {
  exchange: string;
  tradingSymbol: string;
  [key: string]: any;
}

interface GetMultiQuotesParams {
  userId: string;
  data: MultiQuoteItem[];
  [key: string]: any;
}

interface GetQuoteLTPParams {
  userId: string;
  exchange: string;
  tradingSymbol: string;
  [key: string]: any;
}

interface GetMultiQuotesLTPParams {
  userId: string;
  data: MultiQuoteItem[];
  [key: string]: any;
}

interface SearchScriptsParams {
  userId: string;
  stext: string;
  [key: string]: any;
}

interface GetSecurityInfoParams {
  userId: string;
  exchange: string;
  tradingSymbol: string;
  [key: string]: any;
}

interface HoldingsParams {
  userId: string;
  product?: string;
  [key: string]: any;
}

interface LimitsParams {
  userId: string;
  [key: string]: any;
}

interface GetQuotesParams {
  userId: string;
  exchange: string;
  tradingSymbol: string;
  [key: string]: any;
}

interface GetIndexListParams {
  userId: string;
  exchange: string;
  [key: string]: any;
}

interface GetOptionChainParams {
  userId: string;
  exchange: string;
  symbol: string;
  strikePrice: string | number;
  count: string | number;
  expiry?: string;
  [key: string]: any;
}

interface TimePriceSeriesParams {
  userId: string;
  exchange: string;
  tradingSymbol: string;
  endTime: string;
  startTime: string;
  interval: string | number;
  [key: string]: any;
}

interface BrokerageCalculatorParams {
  userId: string;
  exchange: string;
  tradingSymbol: string;
  transactionType: string;
  Product: string;
  quantity: string | number;
  price: string | number;
  strike_price: string | number;
  inst_name: string;
  lot_size: string | number;
  [key: string]: any;
}

interface GetExpiryParams {
  userId: string;
  exchange: string;
  tradingSymbol: string;
  [key: string]: any;
}

interface GetHoldingsParams {
  userId: string;
  // jKey: string;
  [key: string]: any;
}

interface GetFundamentalsParams {
  userId: string;
  exchange: string;
  tradingSymbol: string;
  [key: string]: any;
}

interface PlaceAMOParams {
  userId: string;
  exchange: string;
  tradingSymbol: string;
  quantity: string | number;
  price: string | number;
  product: string;
  transactionType: string;
  priceType: string;
  retention: string;
  remarks: string;
  triggerPrice: string;
  mkt_protection?: string | number;
  [key: string]: any;
}

interface ModifyAMOParams {
  userId: string;
  orderNumber: string;
  quantity: string | number;
  price: string | number;
  priceType: string;
  product: string;
  triggerPrice: string;
  mkt_protection?: string | number;
  [key: string]: any;
}

interface OptionChainGreeksParams {
  userId: string;
  exchange: string;
  symbol: string;
  expiry: string;
  count: string;
  strikePrice: string;
  [key: string]: any;
}


interface PlaceGTTOrderParams {
  userId: string;
  tradingSymbol: string;
  exchange: string;
  validity: string;
  value: string;
  remarks?: string;
  OrderParams: {
    exchange: string;
    tradingSymbol: string;
    transactionType: string;
    product: string;
    priceType: string;
    price: string;
    triggerPrice: string;
    quantity: string;
    retention?: string;
    remarks?: string;
  };
  [key: string]: any;
}


interface ModifyGTTOrderParams {
  userId: string;
  GTTid: string;
  tradingSymbol: string;
  exchange: string;
  validity: string;
  remarks?: string;
  OrderParams: {
    exchange: string;
    tradingSymbol: string;
    transactionType: string;
    product: string;
    priceType: string;
    price: string;
    triggerPrice: string;
    quantity: string;
    retention?: string;
    remarks?: string;
  };
  [key: string]: any;
}
interface GetGTTOrdersParams {
  userId: string;
  [key: string]: any;
}

interface CancelGTTOrderParams {
  userId: string;
  GTTid: string;
  [key: string]: any;
}

interface BasketOrderLeg {
  exchange: string;
  retention: string;
  product: string;
  priceType: string;
  tradingSymbol: string;
  transactionType: string;
  price: string;
  triggerPrice: string;
  quantity: string;
  remarks: string;
  mkt_protection?: string;
  [key: string]: any;
}

interface BasketOrderParams {
  userId: string;
  legs: BasketOrderLeg[];
  [key: string]: any;
}

interface CombinedHoldingsParams {
  userId: string;
  [key: string]: any;
}
  
  
  abstract class AFirstock {
    constructor() {
      if (this.constructor === AFirstock) {
        throw new Error("Abstract classes can't be instantiated.");
      }
    }
  
    abstract getPosts(): Promise<any>;
  
    abstract getUsers(): any;
  
    abstract getPostByUserId(): any;
  
    abstract login(
      params: LoginParams,
      callBack: (error: Error | null, result: Response | null) => void
    ): void;
  
    abstract logout(
      params: { userId: string },
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;

    abstract userDetails(
      params: UserDetailsParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;

    abstract placeOrder(
      params: PlaceOrderParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;  

    abstract orderMargin(
      params: OrderMarginParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;   

    abstract cancelOrder(
      params: CancelOrderParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;

    abstract modifyOrder(
      params: ModifyOrderParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;

    abstract singleOrderHistory(
      params: SingleOrderHistoryParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;
    abstract orderBook(
      params: OrderBookParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;
  
    abstract tradeBook(
      params: TradeBookParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;
  
    abstract positionBook(
      params: PositionsBookParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;
  
    abstract productConversion(
      params: ProductConversionParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;  
    
    abstract holdings(
      params: HoldingsParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;

    abstract limit(
      params: LimitsParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;

    abstract basketMargin(
      params: BasketMarginParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;
    
    abstract getQuote(
      params: GetQuotesParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;  

    abstract getQuoteltp(
      params: GetQuoteLTPParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;  

    abstract getMultiQuotesltp(
      params: GetMultiQuotesLTPParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void; 

    abstract getMultiQuotes(
      params: GetMultiQuotesParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void; 

    abstract searchScrips(
      params: SearchScriptsParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;  

    abstract securityInfo(
      params: GetSecurityInfoParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;  

    abstract indexList(
      params: GetIndexListParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;
    
    abstract optionChain(
      params: GetOptionChainParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;
      
    abstract timePriceSeries(
      params: TimePriceSeriesParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;

    abstract getExpiry(
        params: GetExpiryParams,
        callBack: (error: Error | string | null, result: Response | null) => void
      ): void;

    abstract brokerageCalculator(
        params: BrokerageCalculatorParams,
        callBack: (error: Error | string | null, result: Response | null) => void
      ): void;

    abstract getHoldingsDetails(
        params: GetHoldingsParams,
        callBack: (error: Error | null, result: Response | null) => void
      ): void;

      // WebSocket abstract methods
    abstract initializeWebsockets(
      userId: string,
      model: any,
      config?: any
    ): Promise<[any | null, { error: { message: string } } | null]>;

    abstract closeWebsocket(
      ws: any | null
    ): Promise<{ error: { message: string } } | null>;

    abstract subscribe(
      ws: any | null,
      tokens: string[]
    ): Promise<{ error: { message: string } } | null>;

    abstract unsubscribe(
      ws: any | null,
      tokens: string[]
    ): Promise<{ error: { message: string } } | null>;

    abstract subscribeOptionGreeks(
      ws: any | null,
      tokens: string[]
    ): Promise<{ error: { message: string } } | null>;

    abstract unsubscribeOptionGreeks(
      ws: any | null,
      tokens: string[]
    ): Promise<{ error: { message: string } } | null>;

    abstract getFundamentals(
      params: GetFundamentalsParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;

    abstract placeAMO(
      params: PlaceAMOParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;
    
    abstract modifyAMO(
      params: ModifyAMOParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;
    
    abstract optionChainGreeks(
      params: OptionChainGreeksParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;


    abstract placeGTTOrder(
      params: PlaceGTTOrderParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;


    abstract modifyGTTOrder(
      params: ModifyGTTOrderParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;

    abstract getGTTOrders(
      params: GetGTTOrdersParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;

    abstract cancelGTTOrder(
      params: CancelGTTOrderParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;

    
    abstract basketOrder(
      params: BasketOrderParams,
      callBack: (error: Error | string | null, result: Response | null) => void
    ): void;

    abstract combinedHoldings(
    params: CombinedHoldingsParams,
    callBack: (error: Error | null, result: Response | null) => void
  ): void;

    // Reports

    abstract accountSummary(
      params: ReportDateParams,
      callBack: ReportCallback
    ): void;

    abstract financialSummary(
      params: ReportDateParams,
      callBack: ReportCallback
    ): void;

    abstract ledger(
      params: LedgerParams,
      callBack: ReportCallback
    ): void;

    abstract reportTradeBook(
      params: ReportTradeBookParams,
      callBack: ReportCallback
    ): void;

    abstract holdingStatement(
      params: ReportDateParams,
      callBack: ReportCallback
    ): void;

    abstract positionStatement(
      params: ReportDateParams,
      callBack: ReportCallback
    ): void;

    abstract profitLoss(
      params: ProfitLossParams,
      callBack: ReportCallback
    ): void;

    abstract taxProfitLoss(
      params: TaxProfitLossParams,
      callBack: ReportCallback
    ): void;

    abstract globalReport(
      params: ReportFinYearParams,
      callBack: ReportCallback
    ): void;

    abstract dividends(
      params: ReportFinYearParams,
      callBack: ReportCallback
    ): void;

    abstract contractNotes(
      params: ContractNotesParams,
      callBack: ReportCallback
    ): void;

    abstract contractNoteDownload(
      params: ContractNoteDownloadParams,
      callBack: ReportCallback
    ): void;

    abstract externalLedger(
      params: ReportPeriodParams,
      callBack: ReportCallback
    ): void;

    abstract addExternalTrade(
      params: ExternalTradeParams,
      callBack: ReportCallback
    ): void;

    abstract deleteExternalTrade(
      params: ExternalTradeParams,
      callBack: ReportCallback
    ): void;

}
  
  
  export default AFirstock;