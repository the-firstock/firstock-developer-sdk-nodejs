// WARNING: this file holds real account credentials. Do not commit or share it.
//
// Run from the project root:
//   npx tsc test.ts --target es6 --module commonjs --strict --esModuleInterop --skipLibCheck --outDir node_modules/.test-build && node node_modules/.test-build/test.js
//
// Each report allows one request per minute and 8 per day, so wait a minute
// before running this again.

import Firstock from "./index";

const firstock = new Firstock();

let orderNumber: string = "";
const userDetails = {
  userId: "",
  password: "",
  TOTP: "",
  vendorCode: "",
  apiKey: "",
};

// Adding and deleting an external trade changes real account data.
// Set to true only if you want those two APIs tested.
const RUN_WRITE_TESTS = false;

// ---------------------------------------------------------------------------
// Reports tests
// ---------------------------------------------------------------------------

type Callback = (err: any, result: any) => void;

const formatDate = (d: Date): string =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");

// The financial year starts on 1 April.
const today = new Date();
const fyStart = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;

const date = formatDate(today);
const userId = userDetails.userId;
const day = { userId, date };
const period = { userId, fromDate: `${fyStart}-04-01`, toDate: date };
const finYear = { userId, finYearStart: String(fyStart), finYearEnd: String(fyStart + 1) };

let passed = 0;
let failed = 0;
let skipped = 0;

// Calls an SDK method, prints PASS or FAIL, and returns the response on success.
const check = (name: string, call: (callback: Callback) => void): Promise<any> =>
  new Promise((resolve) => {
    call((err, result) => {
      if (!err && result?.status === "success") {
        passed++;
        console.log(`PASS  ${name}`);
        // The login response carries the session token, so it is not printed.
        if (name !== "login") {
          console.log(JSON.stringify(result.data, null, 2)?.slice(0, 500));
        }
        resolve(result);
      } else {
        failed++;
        console.log(`FAIL  ${name}`, err instanceof Error ? err.message : err || result);
        resolve(null);
      }
    });
  });

const skip = (name: string, reason: string): void => {
  skipped++;
  console.log(`SKIP  ${name}: ${reason}`);
};

const runTests = async (): Promise<void> => {
  const loggedIn = await check("login", (cb) => firstock.login(userDetails, cb));
  if (!loggedIn) {
    process.exitCode = 1;
    return;
  }

  await check("accountSummary", (cb) => firstock.accountSummary(day, cb));
  await check("financialSummary", (cb) => firstock.financialSummary(day, cb));
  await check("ledger", (cb) => firstock.ledger({ ...period, segment: "ALL" }, cb));
  await check("reportTradeBook", (cb) => firstock.reportTradeBook({ ...period, segment: "All" }, cb));
  await check("holdingStatement", (cb) => firstock.holdingStatement(day, cb));
  await check("positionStatement", (cb) => firstock.positionStatement(day, cb));
  await check("profitLoss", (cb) => firstock.profitLoss({ ...period, segment: "CM", type: "absolute" }, cb));
  await check("taxProfitLoss", (cb) => firstock.taxProfitLoss({ ...period, segment: "CM" }, cb));
  await check("globalReport", (cb) => firstock.globalReport(finYear, cb));
  await check("dividends", (cb) => firstock.dividends(finYear, cb));

  const notes = await check("contractNotes", (cb) =>
    firstock.contractNotes({ ...period, page: 1, limit: 20 }, cb),
  );
  const documentName: string | undefined = notes?.data?.contractNotes?.[0]?.documentName;
  if (documentName) {
    await check("contractNoteDownload", (cb) =>
      firstock.contractNoteDownload({ userId, documentName }, cb),
    );
  } else {
    skip("contractNoteDownload", "no contract note to download");
  }

  await check("externalLedger", (cb) => firstock.externalLedger(period, cb));

  if (RUN_WRITE_TESTS) {
    const trade = {
      userId,
      isin: "INF194K01I60",
      date,
      quantity: "9",
      rate: "3355.45",
      tradeType: "IPO",
      buySell: "B" as const,
    };
    const added = await check("addExternalTrade", (cb) => firstock.addExternalTrade(trade, cb));
    // Delete only what this run added, so an existing trade is never removed.
    if (added) {
      await check("deleteExternalTrade", (cb) => firstock.deleteExternalTrade(trade, cb));
    } else {
      skip("deleteExternalTrade", "the trade was not added; check the external ledger");
    }
  } else {
    skip("addExternalTrade", "RUN_WRITE_TESTS is false");
    skip("deleteExternalTrade", "RUN_WRITE_TESTS is false");
  }

  console.log(`\n${passed} passed, ${failed} failed, ${skipped} skipped`);
  if (failed) process.exitCode = 1;
};

runTests();

// ---------------------------------------------------------------------------
// Other API examples (commented out: the order calls act on the real account)
// ---------------------------------------------------------------------------

// firstock.placeOcoOrder(
//   {
//     userId: userDetails.userId,
//     exchange: "NSE",
//     tradingSymbol: "VIKASECO-EQ",
//     validity: "GTT",
//     OrderParamsLeg1: {
//       transactionType: "S",
//       priceType: "LMT",
//       product: "C",
//       triggerPrice: "0.95",
//       quantity: "1",
//       price: "0.94",
//     },
//     OrderParamsLeg2: {
//       transactionType: "S",
//       priceType: "LMT",
//       product: "C",
//       triggerPrice: "1.18",
//       quantity: "1",
//       targetPrice: "1.20",
//     },
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("Error: ", err);
//     console.log("placeOcoOrder Result: ", result);
//   }
// );

// firstock.modifyOcoOrder(
//   {
//     userId: userDetails.userId,
//     OCOid: "",
//     exchange: "NSE",
//     tradingSymbol: "VIKASECO-EQ",
//     OrderParamsLeg1: {
//       transactionType: "S",
//       priceType: "LMT",
//       product: "C",
//       triggerPrice: "0.93",
//       quantity: "1",
//       price: "0.92",
//     },
//     OrderParamsLeg2: {
//       transactionType: "S",
//       priceType: "LMT",
//       product: "C",
//       triggerPrice: "1.15",
//       quantity: "1",
//       targetPrice: "1.16",
//     },
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("Error: ", err);
//     console.log("modifyOcoOrder Result: ", result);
//   },
// );


// firstock.cancelOcoOrder(
//   {
//     userId: userDetails.userId,
//     OCOid: ""
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("Error: ", err);
//     console.log("cancelOcoOrder Result: ", result);
//   },
// );

// // Login and user Details start
// firstock.login(
//   {
//     userId: userDetails.userId,
//     password: userDetails.password,
//     TOTP: userDetails.TOTP,
//     vendorCode: userDetails.vendorCode,
//     apiKey: userDetails.apiKey,
//   },
//   (err: Error | null, result: any) => {
//     console.log("Error: ", err);
//     console.log("Result: ", result);
//   }
// );

// Order and report start
// firstock.placeOrder(
//   {
//     userId: userDetails.userId,
//     exchange: "NSE",
//     tradingSymbol: "IDEA-EQ",
//     quantity: "1",
//     price: "7.00",
//     product: "C",
//     transactionType: "B",
//     priceType: "LMT",
//     retention: "DAY",
//     triggerPrice: "0",
//     remarks: "Add market protection",
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("Error, ", err);
//     console.log("placeOrder Result: ", result);
//     if (result?.data?.orderNumber) {
//       orderNumber = result.data.orderNumber;
//       modifyOrder(orderNumber);
//     } else {
//       console.log("No orderNumber returned");
//     }
//   }
// );

//  const modifyOrder = (orderNumber: string) => {
//   firstock.modifyOrder(
//     {
//       userId: userDetails.userId,
//       orderNumber: orderNumber,
//       price: "7.01",
//       quantity: "1",
//       triggerPrice: "0",
//       tradingSymbol: "IDEA-EQ",
//       exchange: "NSE",
//       priceType: "LMT",
//       product:"C",
//       retention:"DAY"
//     },
//     (err: Error | string | null, result: any) => {
//       console.log("Error, ", err);
//       console.log("modifyOrder Result: ", result);
//       if (!err) {
//         modifyOrder(orderNumber);
//       }
//     }
//   );
//  }

// const singleOrderHistory = (orderNumber: string) => {
//   firstock.singleOrderHistory({ userId: userDetails.userId, orderNumber: orderNumber }, (err: Error | string | null, result: any) => {
//     console.log("Error, ", err);
//     console.log("singleOrderHistory Result: ", result);
//     if (!err) {
//       cancelOrder(orderNumber);
//     }
//   });
// };

// const cancelOrder = (orderNumber: string) => {
//   firstock.cancelOrder({ userId: userDetails.userId, orderNumber: orderNumber }, (err: Error | string | null, result: any) => {
//     console.log("Error, ", err);
//     console.log("Cancel Result: ", result);
//   });
// };

// // Get User Details
// firstock.userDetails(
//   { userId: userDetails.userId },
//   (err: Error | string | null, result: any) => {
//     console.log("getUserDetails Error, ", err);
//     console.log("getUserDetails Result: ", result);
//   }
// );

// // Order Margin
// firstock.orderMargin(
//   {
//     userId: userDetails.userId,
//     exchange: "NSE",
//     tradingSymbol: "IDEA-EQ",
//     quantity: "1",
//     price: "10.00",
//     product: "C",
//     transactionType: "B",
//     priceType: "LMT",
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("orderMargin Error, ", err);
//     console.log("orderMargin Result: ", result);
//   }
// );

// // Order Book
// firstock.orderBook(
//   { userId: userDetails.userId },
//   (err: Error | string | null, result: any) => {
//     console.log("Error, ", err);
//     console.log("orderBook Result: ", result);
//   }
// );

// // Trade Book
// firstock.tradeBook(
//   { userId: userDetails.userId },
//   (err: Error | string | null, result: any) => {
//     console.log("tradeBook Error, ", err);
//     console.log("tradeBook Result: ", result);
//   }
// );

// // Positions Book
// firstock.positionBook(
//   { userId: userDetails.userId },
//   (err: Error | string | null, result: any) => {
//     console.log("positionsBook Error, ", err);
//     console.log("positionsBook Result: ", result);
//   }
// );

// Product Conversion
// firstock.productConversion(
//   {
//     userId: userDetails.userId,
//     exchange: "NFO",
//     tradingSymbol: "NIFTY",
//     quantity: "250",
//     product: "C",
//     previousProduct: "I"
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("productConversion Error, ", err);
//     console.log("productConversion Result: ", result);
//   }
// );

// firstock.productConversion(
//   {
//     userId: userDetails.userId,
//     exchange: "NFO",
//     tradingSymbol: "NIFTY",
//     quantity: "250",
//     product: "C",
//     previousProduct: "I",
//     msgFlag: "1" // Buy and Day
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("productConversion (Buy & Day) Error: ", err);
//     console.log("productConversion (Buy & Day) Result: ", result);
//   }
// );

// Holdings
// firstock.holdings(
//   { userId: userDetails.userId},//, product: "C"
//   (err: Error | string | null, result: any) => {
//     console.log("holdings Error, ", err);
//     console.log("holdings Result: ", result);
//   }
// );

// Limits
// firstock.limit(
//   { userId: userDetails.userId },
//   (err: Error | string | null, result: any) => {
//     console.log("Error, ", err);
//     console.log("limits Result: ", result);
//   }
// );

// Basket Margin
// firstock.basketMargin(
//   {
//     userId: userDetails.userId,
//     exchange: "NSE",
//     transactionType: "B",
//     product: "C",
//     tradingSymbol: "RELIANCE-EQ",
//     quantity: "1",
//     priceType: "MKT",
//     price: "0",
//     BasketList_Params: [
//       {
//         exchange: "NSE",
//         transactionType: "B",
//         product: "C",
//         tradingSymbol: "IDEA-EQ",
//         quantity: "1",
//         priceType: "MKT",
//         price: "0"
//       }
//     ],
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("basketMargin Error, ", err);
//     console.log("basketMargin Result: ", result);
//   }
// );
// Get Quotes
// firstock.getQuote(
//   {
//     userId: userDetails.userId,
//     exchange: "NSE",
//     tradingSymbol: "IDEA-EQ",
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("getQuotes Error, ", err);
//     console.log("getQuotes Result: ", result);
//   }
// );

// Get Quote LTP
// firstock.getQuoteltp(
//   {
//     userId: userDetails.userId,
//     exchange: "NSE",
//     tradingSymbol: "RELIANCE-EQ",
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("getQuoteltp Error, ", err);
//     console.log("getQuoteltp Result: ", result);
//   }
// );

// Get Multi Quotes
// firstock.getMultiQuotes(
//   {
//     userId: userDetails.userId,
//     data: [
//       { exchange: "NSE", tradingSymbol: "Nifty 50" },
//       { exchange: "NSE", tradingSymbol: "NIFTY03APR25C23500" },
//       { exchange: "NFO", tradingSymbol: "Nifty 50" },
//       { exchange: "NFO", tradingSymbol: "NIFTY03APR25C23500" },
//     ],
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("getMultiQuotes Error, ", err);
//     console.log("getMultiQuotes Result: ", result);
//   }
// );

// Get Multi Quotes LTP
// firstock.getMultiQuotesltp(
//   {
//     userId: userDetails.userId,
//     data: [{ exchange: "NSE", tradingSymbol: "Nifty 50" }],
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("getMultiQuotesltp Error, ", err);
//     console.log("getMultiQuotesltp Result: ", result);
//   }
// );

// Search Scripts
// firstock.searchScrips(
//   { userId: userDetails.userId, stext: "ITC" },
//   (err: Error | string | null, result: any) => {
//     console.log("searchScripts Error, ", err);
//     console.log("searchScripts Result: ", result);
//   }
// );

// firstock.securityInfo(
//   {
//     userId: userDetails.userId,
//     exchange: "NSE",
//     tradingSymbol: "NIFTY",
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("getSecurityInfo Error, ", err);
//     console.log("getSecurityInfo Result: ", result);
//   }
// );

// Get Index List
// firstock.indexList(
//   { userId: userDetails.userId, exchange: "NSE" },
//   (err: Error | string | null, result: any) => {
//     console.log("getIndexList Error, ", err);
//     console.log("getIndexList Result: ", result);
//   }
// );

// Get Option Chain
// firstock.optionChain(
//   {
//     userId: userDetails.userId,
//     exchange: "NFO",
//     symbol: "NIFTY",
//     expiry: "17APR25",
//     count: "5",
//     strikePrice: "23150"
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("optionChain Error, ", err);
//     console.log("optionChain Result: ", result);
//   }
// );

// firstock.timePriceSeries(
//   {
//     userId: userDetails.userId,
//     exchange: "NSE",
//     tradingSymbol: "NIFTY",
//     startTime: "09:15:00 23-04-2025",
//     endTime: "15:29:00 23-04-2025",
//     interval: "1mi",
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("timePriceSeries Error, ", err);
//     console.log("timePriceSeries Result: ", result);
//   }
// );

// firstock.getExpiry(
//   {
//     userId: userDetails.userId,
//     exchange: "NSE",
//     tradingSymbol: "NIFTY"
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("getExpiry Error, ", err);
//     console.log("getExpiry Result: ", result);
//   }
// );

// firstock.brokerageCalculator(
//   {
//     userId: userDetails.userId,
//     exchange: "NFO",
//     tradingSymbol: "RELIANCE27FEB25F",
//     transactionType: "B",
//     Product: "M",
//     quantity: "500",
//     price: "125930",
//     strike_price: "0",
//     inst_name: "FUTSTK",
//     lot_size: "1"
//   },
//   (err: Error | string | null, result: any) => {
//     console.log("brokerageCalculator Error, ", err);
//     console.log("brokerageCalculator Result: ", result)
//   }
// )

// Get Holdings Details
// firstock.getHoldingsDetails(
//   {
//     userId: userDetails.userId
//     },
//   (err: Error | null, result: any) => {
//     console.log("Error: ", err);
//     console.log("Result: ", result);
//   }
// );

// Logout
// firstock.logout(
//   { userId: userDetails.userId },
//   (err: Error | string | null, result: any) => {
//     console.log("Error, ", err);
//     console.log("Result: ", result);
//   }
// );
