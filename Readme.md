
# The Firstock Developer API Nodejs client - 

To communicate with the Firstock Developer API using Nodejs, you can use the official Nodejs client library provided by Firstock.
Licensed under the MIT License.


[Version - 1.2.1](https://www.npmjs.com/package/firstock)


## Documentation

* Nodejs client documentation

## Installing the client

Use the package manager [npm](https://www.npmjs.com/) to install thefirstock.

```bash
npm install firstock
```

## API usage

```javascript
const Firstock = require("firstock");

const firstock = new Firstock();

// Login
firstock.login({
  userId: "",
  password: "",
  TOTP: "",
  DOBnPAN: "",
  vendorCode: "",
  apiKey: ""
}, (err, result) => {
  console.log("login Error, ", err);
  console.log("login Result: ", result);
});

// Place an Order
firstock.placeOrder({
  userId: "",
  exchange: "",
  tradingSymbol: "",
  quantity: "",
  price: "",
  product: "",
  transactionType: "",
  priceType: "",
  retention: "",
  triggerPrice: "",
  remarks: "",
}, (err, result) => {
  console.log("placeOrder Error, ", err);
  console.log("placeOrder Result: ", result);
});

// Modify an Order
firstock.modifyOrder({
  userId: "",
  orderNumber: "",
  price: "",
  quantity: "",
  triggerPrice: "",
  tradingSymbol: "",
  exchange: "",
  priceType: "",
  product: "",
  retention: ""
}, (err, result) => {
  console.log("modifyOrder Error, ", err);
  console.log("modifyOrder Result: ", result);
});

// Cancel an Order
firstock.cancelOrder({
  userId: "",
  orderNumber: ""
}, (err, result) => {
  console.log("cancelOrder Error, ", err);
  console.log("cancelOrder Result: ", result);
});

// Place Oco Order
firstock.placeOcoOrder(
  {
    userId: "",
    exchange: "NSE",
    tradingSymbol: "VIKASECO-EQ",
    validity: "GTT",
    OrderParamsLeg1: {
      transactionType: "S",
      priceType: "LMT",
      product: "C",
      triggerPrice: "0.95",
      quantity: "1",
      price: "0.94",
    },
    OrderParamsLeg2: {
      transactionType: "S",
      priceType: "LMT",
      product: "C",
      triggerPrice: "1.18",
      quantity: "1",
      targetPrice: "1.20",
    },
  },
  (err: Error | string | null, result: any) => {
    console.log("placeOcoOrder Error, ", err);
    console.log("placeOcoOrder Result: ", result);
  }
);

// Modify Oco Order
firstock.modifyOcoOrder(
  {
    userId: "",
    OCOid: "",
    exchange: "NSE",
    tradingSymbol: "VIKASECO-EQ",
    OrderParamsLeg1: {
      transactionType: "S",
      priceType: "LMT",
      product: "C",
      triggerPrice: "0.93",
      quantity: "1",
      price: "0.92",
    },
    OrderParamsLeg2: {
      transactionType: "S",
      priceType: "LMT",
      product: "C",
      triggerPrice: "1.15",
      quantity: "1",
      targetPrice: "1.16",
    },
  },
  (err: Error | string | null, result: any) => {
    console.log("modifyOcoOrder Error, ", err);
    console.log("modifyOcoOrder Result: ", result);
  },
);

// Cancel Oco Order
firstock.cancelOcoOrder(
  {
    userId: "",
    OCOid: ""
  },
  (err: Error | string | null, result: any) => {
    console.log("cancelOcoOrder Error, ", err);
    console.log("cancelOcoOrder Result: ", result);
  },
);

// Single Order History
firstock.singleOrderHistory({
  userId: "",
  orderNumber: ""
}, (err, result) => {
  console.log("singleOrderHistory Error, ", err);
  console.log("singleOrderHistory Result: ", result);
});

// Order Book
firstock.orderBook({ userId: "" }, (err, result) => {
  console.log("orderBook Error, ", err);
  console.log("orderBook Result: ", result);
});

// Trade Book
firstock.tradeBook({ userId: "" }, (err, result) => {
  console.log("tradeBook Error, ", err);
  console.log("tradeBook Result: ", result);
});

// Position Book
firstock.positionBook({ userId: "" }, (err, result) => {
  console.log("positionBook Error, ", err);
  console.log("positionBook Result: ", result);
});

// Holdings
firstock.holdings({ userId: "" }, (err, result) => {
  console.log("holdings Error, ", err);
  console.log("holdings Result: ", result);
});

// Limits
firstock.limit({ userId: "" }, (err, result) => {
  console.log("limit Error, ", err);
  console.log("limit Result: ", result);
});

// Order Margin
firstock.orderMargin({
  userId: "",
  exchange: "",
  tradingSymbol: "",
  quantity: "",
  price: "",
  product: "",
  transactionType: "",
  priceType: ""
}, (err, result) => {
  console.log("orderMargin Error, ", err);
  console.log("orderMargin Result: ", result);
});

// Basket Margin
firstock.basketMargin({
  userId: "",
  exchange: "",
  transactionType: "",
  product: "",
  tradingSymbol: "",
  quantity: "",
  priceType: "",
  price: "",
  BasketList_Params: [ /* array of order objects */ ]
}, (err, result) => {
  console.log("basketMargin Error, ", err);
  console.log("basketMargin Result: ", result);
});

// Product Conversion
firstock.productConversion({
  userId: "",
  exchange: "",
  tradingSymbol: "",
  quantity: "",
  product: "",
  previousProduct: ""
}, (err, result) => {
  console.log("productConversion Error, ", err);
  console.log("productConversion Result: ", result);
});

// Brokerage Calculator
firstock.brokerageCalculator({
  userId: "",
  exchange: "",
  tradingSymbol: "",
  transactionType: "",
  Product: "",
  quantity: "",
  price: "",
  strike_price: "",
  inst_name: "",
  lot_size: ""
}, (err, result) => {
  console.log("brokerageCalculator Error, ", err);
  console.log("brokerageCalculator Result: ", result);
});

// Get Quote
firstock.getQuote({
  userId: "",
  exchange: "",
  tradingSymbol: ""
}, (err, result) => {
  console.log("getQuote Error, ", err);
  console.log("getQuote Result: ", result);
});

// Get LTP
firstock.getQuoteltp({
  userId: "",
  exchange: "",
  tradingSymbol: ""
}, (err, result) => {
  console.log("getQuoteltp Error, ", err);
  console.log("getQuoteltp Result: ", result);
});

// Get Multi Quotes
firstock.getMultiQuotes({
  userId: "",
  data: [
    { exchange: "", tradingSymbol: "" },
    // more symbols
  ]
}, (err, result) => {
  console.log("getMultiQuotes Error, ", err);
  console.log("getMultiQuotes Result: ", result);
});

// Get Multi Quotes LTP
firstock.getMultiQuotesltp({
  userId: "",
  data: [
    { exchange: "", tradingSymbol: "" },
    // more symbols
  ]
}, (err, result) => {
  console.log("getMultiQuotesltp Error, ", err);
  console.log("getMultiQuotesltp Result: ", result);
});

// Get Index List
firstock.indexList({ userId: "", exchange: "" }, (err, result) => {
  console.log("indexList Error, ", err);
  console.log("indexList Result: ", result);
});

// Get Expiry
firstock.getExpiry({
  userId: "",
  exchange: "",
  tradingSymbol: ""
}, (err, result) => {
  console.log("getExpiry Error, ", err);
  console.log("getExpiry Result: ", result);
});

// Option Chain
firstock.optionChain({
  userId: "",
  exchange: "",
  symbol: "",
  expiry: "",
  count: "",
  strikePrice: ""
}, (err, result) => {
  console.log("optionChain Error, ", err);
  console.log("optionChain Result: ", result);
});

// Option Chain Greeks
firstock.optionChainGreeks({
  userId: "",
  exchange: "",
  symbol: "",
  expiry: "",
  count: "",
  strikePrice: ""
}, (err, result) => {
  console.log("optionChainGreeks Error, ", err);
  console.log("optionChainGreeks Result: ", result);
});

// Search Scrips
firstock.searchScrips({ userId: "", stext: "" }, (err, result) => {
  console.log("searchScrips Error, ", err);
  console.log("searchScrips Result: ", result);
});

// Historical Data
firstock.timePriceSeries({
  userId: "",
  exchange: "",
  tradingSymbol: "",
  startTime: "",
  endTime: "",
  interval: ""
}, (err, result) => {
  console.log("timePriceSeries Error, ", err);
  console.log("timePriceSeries Result: ", result);
});

// Place AMO
firstock.placeAMO({
  userId: "",
  exchange: "",
  tradingSymbol: "",
  quantity: "",
  price: "",
  product: "",
  transactionType: "",
  priceType: "",
  retention: "",
  triggerPrice: "",
  remarks: "",
}, (err, result) => {
  console.log("placeAMO Error, ", err);
  console.log("placeAMO Result: ", result);
});

// Modify AMO
firstock.modifyAMO({
  userId: "",
  orderNumber: "",
  quantity: "",
  price: "",
  priceType: "",
  product: "",
  triggerPrice: "",
}, (err, result) => {
  console.log("modifyAMO Error, ", err);
  console.log("modifyAMO Result: ", result);
});

// Place GTT Order
firstock.placeGTTOrder({
  userId: "",
  tradingSymbol: "",
  exchange: "",
  validity: "GTT",
  value: "",
  remarks: "",
  OrderParams: {
    exchange: "",
    tradingSymbol: "",
    transactionType: "",
    product: "",
    priceType: "",
    price: "",
    triggerPrice: "",
    quantity: "",
    retention: "",
    remarks: "",
  },
}, (err, result) => {
  console.log("placeGTTOrder Error, ", err);
  console.log("placeGTTOrder Result: ", result);
});

// Modify GTT Order
firstock.modifyGTTOrder({
  userId: "",
  GTTid: "",
  tradingSymbol: "",
  exchange: "",
  validity: "GTT",
  remarks: "",
  OrderParams: {
    exchange: "",
    tradingSymbol: "",
    transactionType: "",
    product: "",
    priceType: "",
    price: "",
    triggerPrice: "",
    quantity: "",
    retention: "",
    remarks: "",
  },
}, (err, result) => {
  console.log("modifyGTTOrder Error, ", err);
  console.log("modifyGTTOrder Result: ", result);
});

// Get GTT Orders
firstock.getGTTOrders({
  userId: "",
}, (err, result) => {
  console.log("getGTTOrders Error, ", err);
  console.log("getGTTOrders Result: ", result);
});

// Cancel GTT Order
firstock.cancelGTTOrder({
  userId: "",
  GTTid: "",
}, (err, result) => {
  console.log("cancelGTTOrder Error, ", err);
  console.log("cancelGTTOrder Result: ", result);
});


```

## Reports

Account statements, profit and loss, tax and ledger reports for the logged-in user. Dates are in `YYYY-MM-DD` format.

Each report allows one request per minute and 8 per day (IST) per user. On failure, `err` holds the API response with `code`, `name` and `error.message`.

```javascript
// Account Summary
firstock.accountSummary({
  userId: "",
  date: "2026-04-01"
}, (err, result) => {
  console.log("accountSummary Error, ", err);
  console.log("accountSummary Result: ", result);
});

// Financial Summary
firstock.financialSummary({
  userId: "",
  date: "2026-04-01"
}, (err, result) => {
  console.log("financialSummary Error, ", err);
  console.log("financialSummary Result: ", result);
});

// Ledger
firstock.ledger({
  userId: "",
  fromDate: "2026-04-01", toDate: "2026-06-30", segment: "ALL"
}, (err, result) => {
  console.log("ledger Error, ", err);
  console.log("ledger Result: ", result);
});

// Report Trade Book
firstock.reportTradeBook({
  userId: "",
  fromDate: "2026-04-01", toDate: "2026-06-30", segment: "All"
}, (err, result) => {
  console.log("reportTradeBook Error, ", err);
  console.log("reportTradeBook Result: ", result);
});

// Holding Statement
firstock.holdingStatement({
  userId: "",
  date: "2026-04-01"
}, (err, result) => {
  console.log("holdingStatement Error, ", err);
  console.log("holdingStatement Result: ", result);
});

// Position Statement
firstock.positionStatement({
  userId: "",
  date: "2026-04-01"
}, (err, result) => {
  console.log("positionStatement Error, ", err);
  console.log("positionStatement Result: ", result);
});

// Profit Loss
firstock.profitLoss({
  userId: "",
  fromDate: "2026-04-01", toDate: "2026-06-30", segment: "CM", type: "absolute"
}, (err, result) => {
  console.log("profitLoss Error, ", err);
  console.log("profitLoss Result: ", result);
});

// Tax Profit Loss
firstock.taxProfitLoss({
  userId: "",
  fromDate: "2026-04-01", toDate: "2026-06-30", segment: "CM"
}, (err, result) => {
  console.log("taxProfitLoss Error, ", err);
  console.log("taxProfitLoss Result: ", result);
});

// Global Report
firstock.globalReport({
  userId: "",
  finYearStart: "2025", finYearEnd: "2026"
}, (err, result) => {
  console.log("globalReport Error, ", err);
  console.log("globalReport Result: ", result);
});

// Dividends
firstock.dividends({
  userId: "",
  finYearStart: "2025", finYearEnd: "2026"
}, (err, result) => {
  console.log("dividends Error, ", err);
  console.log("dividends Result: ", result);
});

// Contract Notes
firstock.contractNotes({
  userId: "",
  fromDate: "2026-04-01", toDate: "2026-06-30", page: 1, limit: 20
}, (err, result) => {
  console.log("contractNotes Error, ", err);
  console.log("contractNotes Result: ", result);
});

// Contract Note Download
firstock.contractNoteDownload({
  userId: "",
  documentName: "AB1234_1_20260401"
}, (err, result) => {
  console.log("contractNoteDownload Error, ", err);
  console.log("contractNoteDownload Result: ", result);
});

// External Ledger
firstock.externalLedger({
  userId: "",
  fromDate: "2026-04-01", toDate: "2026-06-30"
}, (err, result) => {
  console.log("externalLedger Error, ", err);
  console.log("externalLedger Result: ", result);
});

// Add External Trade
firstock.addExternalTrade({
  userId: "",
  isin: "INF194K01I60", date: "2026-05-12", quantity: "9",
  rate: "3355.45", tradeType: "IPO", buySell: "B"
}, (err, result) => {
  console.log("addExternalTrade Error, ", err);
  console.log("addExternalTrade Result: ", result);
});

// Delete External Trade
firstock.deleteExternalTrade({
  userId: "",
  isin: "INF194K01I60", date: "2026-05-12", quantity: "9",
  rate: "3355.45", tradeType: "IPO", buySell: "B"
}, (err, result) => {
  console.log("deleteExternalTrade Error, ", err);
  console.log("deleteExternalTrade Result: ", result);
});
```

```javascript
WebSockets

Order Update Feed

const { Firstock, FirstockWebSocket } = require('./websockets');

// Define callback method 
function orderBookData(data) {
    console.log(data);
}

const userId = 'YOUR_USER_ID';

const model = new FirstockWebSocket({
    order_data: orderBookData
});

async function main() {
    const [conn, err] = await Firstock.initializeWebsockets(userId, model);
    console.log("Error:", err);

    await new Promise(resolve => setTimeout(resolve, 25000));

    // Close WebSocket connection
    const closeErr = await Firstock.closeWebsocket(conn);
    console.log("Close Error:", closeErr);
}

main();

Position Update Feed

const { Firstock, FirstockWebSocket } = require('./websockets');

// Define callback method 
function positionBookData(data) {
    console.log(data);
}

const userId = 'YOUR_USER_ID';

const model = new FirstockWebSocket({
    position_data: positionBookData
});

async function main() {
    const [conn, err] = await Firstock.initializeWebsockets(userId, model);
    console.log("Error:", err);

    await new Promise(resolve => setTimeout(resolve, 25000));

    // Close WebSocket connection
    const closeErr = await Firstock.closeWebsocket(conn);
    console.log("Close Error:", closeErr);
}

main();


Subscribe Feed

const { Firstock, FirstockWebSocket } = require('./websockets');

// Define callback method 
function subscribeFeedData(data) {
    console.log(data);
}

const userId = 'YOUR_USER_ID';

const model = new FirstockWebSocket({
    subscribe_feed_data: subscribeFeedData,
    tokens: ["NSE:26000"]
});

async function main() {
    const [conn, err] = await Firstock.initializeWebsockets(userId, model);
    console.log("Error:", err);

    if (conn) {
        const subscribeErr = await Firstock.subscribe(conn, ["BSE:1"]);
        console.log("Subscribe Error:", subscribeErr);
    }

    await new Promise(resolve => setTimeout(resolve, 25000));

    // Unsubscribe
    const unsubErr = await Firstock.unsubscribe(conn, ["NSE:26000", "BSE:1"]);
    console.log("Unsubscribe Error:", unsubErr);

    await new Promise(resolve => setTimeout(resolve, 5000));

    // Close WebSocket connection
    const closeErr = await Firstock.closeWebsocket(conn);
    console.log("Close Error:", closeErr);
}

main();

Subscribe Option Greeks Feed

const { Firstock, FirstockWebSocket } = require('./websockets');

// Define callback method 
function subscribeOptionGreeksData(data) {
    console.log(data);
}

const userId = 'YOUR_USER_ID';

const model = new FirstockWebSocket({
    subscribe_option_greeks_data: subscribeOptionGreeksData,
    option_greeks_tokens: ["NFO:44297"]
});

async function main() {
    const [conn, err] = await Firstock.initializeWebsockets(userId, model);
    console.log("Error:", err);

    if (conn) {
        const subscribeErr = await Firstock.subscribeOptionGreeks(conn, ["NFO:44298"]);
        console.log("Subscribe Error:", subscribeErr);
    }

    await new Promise(resolve => setTimeout(resolve, 25000));

    // Unsubscribe
    const unsubErr = await Firstock.unsubscribeOptionGreeks(conn, ["NFO:44297", "NFO:44298"]);
    console.log("Unsubscribe Error:", unsubErr);

    await new Promise(resolve => setTimeout(resolve, 5000));

    // Close WebSocket connection
    const closeErr = await Firstock.closeWebsocket(conn);
    console.log("Close Error:", closeErr);
}

main();

```


Refer to the [Firstock Connect Documentation](https://connect.thefirstock.com/)  for the complete list of supported methods.



## Changelog

Check release notes.






