const crypto = require("crypto");
const { db } = require("../config/firebase");

const visitorsCollection = db.collection("visitors");

function hashIp(ip) {
  const secret = process.env.IP_HASH_SECRET;

  if (!secret || !ip) {
    return null;
  }

  return crypto.createHmac("sha256", secret).update(ip).digest("hex");
}

function getDeviceType(userAgent = "") {
  if (/ipad|tablet/i.test(userAgent)) return "tablet";
  if (/mobile|android|iphone/i.test(userAgent)) return "mobile";

  return "desktop";
}

function getBrowser(userAgent = "") {
  if (/edg/i.test(userAgent)) return "Edge";
  if (/opr|opera/i.test(userAgent)) return "Opera";
  if (/chrome|chromium/i.test(userAgent)) return "Chrome";
  if (/firefox/i.test(userAgent)) return "Firefox";
  if (/safari/i.test(userAgent)) return "Safari";

  return "Other";
}

async function trackVisitor({ visitorId, ip, userAgent }) {
  const visitorRef = visitorsCollection.doc(visitorId);
  const now = new Date();

  const visitorData = {
    ipHash: hashIp(ip),
    deviceType: getDeviceType(userAgent),
    browser: getBrowser(userAgent),
    lastSeen: now,
  };

  const isNewVisitor = await db.runTransaction(async (transaction) => {
    const visitorDoc = await transaction.get(visitorRef);

    if (!visitorDoc.exists) {
      transaction.set(visitorRef, {
        visitorId,
        ...visitorData,
        firstSeen: now,
      });

      return true;
    }

    transaction.update(visitorRef, visitorData);

    return false;
  });

  return {
    visitorId,
    isNewVisitor,
  };
}

async function getVisitorStats() {
  const [total, desktop, mobile, tablet] = await Promise.all([
    visitorsCollection.count().get(),
    visitorsCollection.where("deviceType", "==", "desktop").count().get(),
    visitorsCollection.where("deviceType", "==", "mobile").count().get(),
    visitorsCollection.where("deviceType", "==", "tablet").count().get(),
  ]);

  return {
    totalUniqueVisitors: total.data().count,
    devices: {
      desktop: desktop.data().count,
      mobile: mobile.data().count,
      tablet: tablet.data().count,
    },
  };
}

module.exports = {
  trackVisitor,
  getVisitorStats
};
