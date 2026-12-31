"use strict";

const express = require("express");
const helmet = require("helmet");
const path = require("path");

const {
  createContactRouter,
} = require("./routes/contact");

const app = express();
const PORT = process.env.PORT || 8080;

const websiteRoot = path.join(__dirname, "website");

const pages = new Map([
  ["/", "index.html"],
  ["/why-signal-audits-work", "pages/how-it-works.html"],
  ["/signal-interpreter", "pages/signal-interpreter.html"],
  ["/audit-submitted", "pages/audit-submitted.html"],
  ["/inside-a-signal-audit", "pages/inside-a-signal-audit.html"],
  ["/case-studies", "pages/case-studies.html"],
  ["/whitepapers", "pages/whitepapers.html"],
  ["/whitepapers/from-observability-to-operational-intelligence", "pages/whitepapers/from-observability-to-operational-intelligence.html"],
  ["/whitepapers/from-authority-to-actionable-intelligence", "pages/whitepapers/from-authority-to-actionable-intelligence.html"],
  ["/whitepapers/from-signals-to-decisions", "pages/whitepapers/from-signals-to-decisions.html"],
  ["/pricing", "pages/pricing.html"],
  ["/who-we-are", "pages/who-we-are.html"],
  ["/partners", "pages/partners.html"],
  ["/case-studies/splunk-mltk-birch-signal-audit", "pages/case-studies/splunk-mltk-birch-algorithm.html"],
  ["/case-studies/production-throttling-detection-during-ocp-migration", "pages/case-studies/production-throttling-detection-during-ocp-migration.html"],
  ["/case-studies/ocp-migration-dark-mode-testing", "pages/case-studies/ocp-migration-dark-mode-testing.html"],
  ["/case-studies/incident-response-and-operational-ownership", "pages/case-studies/incident-response-and-operational-ownership.html"],
  ["/case-studies/alert-fatigue-reduction-through-signal-classification", "pages/case-studies/alert-fatigue-reduction-through-signal-classification.html"],
  ["/case-studies/ai-fails-silently-a-systems-perspective", "pages/case-studies/ai-fails-silently-a-systems-perspective.html"],
    ["/case-studies/oasse-vanguard-pilot", "pages/case-studies/oasse-vanguard-pilot.html"],
  ["/faq", "pages/faq.html"],
  ["/signal-audit-slack", "pages/signal-audit-slack.html"],
  ["/enterprise-operational-review", "pages/enterprise-operational-review.html"],
  ["/product-walkthrough/grafana-alert-to-slack", "pages/product-walkthrough/grafana-alert-to-slack.html"],
  ["/integrations", "pages/integrations/index.html"],
  ["/integrations/grafana", "pages/integrations/grafana.html"],
  ["/integrations/datadog", "pages/integrations/datadog.html"],
  ["/product-walkthrough/datadog-monitor-to-slack", "pages/product-walkthrough/datadog-monitor-to-slack.html"],
  ["/security", "pages/security.html"],
  ["/contact", "pages/contact/index.html"],
]);

const redirects = new Map([
  ["/signal-audit", "/"],
  ["/integrations/index", "/integrations"],
  ["/how-it-works", "/why-signal-audits-work"],
  ["/signal-over-noise-understand-whats-happening-in-your-system-1", "/"],
]);

app.disable("x-powered-by");
app.use(
  helmet({
    referrerPolicy: {
      policy: "strict-origin-when-cross-origin",
    },
    contentSecurityPolicy: {
      directives: {
        "frame-src": [
          "'self'",
          "https://www.youtube.com",
          "https://www.youtube-nocookie.com",
        ],
        "script-src": [
          "'self'",
          "https://www.youtube.com",
          "https://www.youtube-nocookie.com",
          "https://www.googletagmanager.com",
          "https://elfsightcdn.com",
          "https://universe-static.elfsightcdn.com",
        ],
        "connect-src": [
          "'self'",
          "https://www.youtube.com",
          "https://www.youtube-nocookie.com",
          "https://www.google-analytics.com",
          "https://*.google-analytics.com",
          "https://core.service.elfsight.com",
          "https://widget-data.service.elfsight.com",
          "https://universe-static.elfsightcdn.com",
          "https://centrifugo.service.elfsight.com",
          "https://minimalism-studios-signal-interpreter-arak36xeq.vercel.app",
        ],
        "img-src": [
          "'self'",
          "data:",
          "https://i.ytimg.com",
          "https://*.googleusercontent.com",
          "https://widget-data-static.elfsightcdn.com",
        ],
      },
    },
  })
);

app.use((req, res, next) => {
  if (req.hostname.toLowerCase() === "www.signal-audit.com") {
    return res.redirect(301, "https://signal-audit.com" + req.originalUrl);
  }

  next();
});

app.use(
  "/assets",
  express.static(path.join(websiteRoot, "assets"))
);

app.use(
  express.json({
    limit: "64kb",
  })
);

const contactRouter =
  createContactRouter({
    isMarketingHost: () => true,

    resendApiKey:
      process.env.RESEND_API_KEY,

    contactEmailTo:
      process.env.CONTACT_EMAIL_TO,
  });

app.use(
  "/api/contact",
  contactRouter,
);

app.get("/sitemap.xml", (req, res) => {
  res.type("application/xml");
  res.sendFile(path.join(websiteRoot, "sitemap.xml"));
});

app.get("/robots.txt", (req, res) => {
  res.type("text/plain");
  res.sendFile(path.join(websiteRoot, "robots.txt"));
});

app.use((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.sendStatus(405);
  }

  let pathname = req.path;

  if (pathname.length > 1 && pathname.endsWith("/")) {
    pathname = pathname.slice(0, -1);
  }

  const redirectTarget = redirects.get(pathname);

  if (redirectTarget) {
    return res.redirect(301, redirectTarget);
  }

  const page = pages.get(pathname);

  if (page) {
    return res.sendFile(path.join(websiteRoot, page));
  }

  return res
    .status(404)
    .sendFile(path.join(websiteRoot, "404.html"));
});

app.listen(PORT, () => {
  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: "info",
      event: "marketing_service_started",
      port: PORT,
    })
  );
});
