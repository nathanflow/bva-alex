import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const INDUSTRIES = {
  b2c: [
    { key:"fashion",   label:"Fashion & Apparel",      cr:"1.01", aov:"142",   ctr:"6.42" },
    { key:"luxury",    label:"Luxury",                 cr:"0.40", aov:"347",   ctr:"6.42" },
    { key:"beauty",    label:"Beauty & Personal Care", cr:"2.32", aov:"80",    ctr:"6.42" },
    { key:"food",      label:"Food & Beverage",        cr:"4.60", aov:"78",    ctr:"6.42" },
    { key:"home",      label:"Home & Garden",          cr:"2.02", aov:"187",   ctr:"6.42" },
    { key:"pet",       label:"Pet Care",               cr:"4.00", aov:"68",    ctr:"6.42" },
    { key:"retail",    label:"Retail / Multi-Brand",   cr:"2.92", aov:"125",   ctr:"6.42" },
    { key:"ecommerce", label:"eCommerce (General)",    cr:"2.92", aov:"150",   ctr:"6.42" },
    { key:"consumer",  label:"Consumer Goods",         cr:"1.80", aov:"110",   ctr:"6.42" },
    { key:"other_b2c", label:"Other / Not Listed",     cr:null,   aov:null,    ctr:null   },
  ],
  b2b: [
    { key:"saas",          label:"SaaS / Software",         cr:"21", aov:"26265", ctr:"6.82" },
    { key:"agency",        label:"Agency / Services",        cr:"20", aov:"40000", ctr:"6.82" },
    { key:"manufacturing", label:"Manufacturing",            cr:"18", aov:"55000", ctr:"5.10" },
    { key:"fintech",       label:"Financial Services",       cr:"15", aov:"35000", ctr:"6.00" },
    { key:"healthcare",    label:"Healthcare",               cr:"16", aov:"30000", ctr:"5.50" },
    { key:"logistics",     label:"Logistics / Supply Chain", cr:"17", aov:"45000", ctr:"5.20" },
    { key:"media",         label:"Media / Publishing",       cr:"19", aov:"20000", ctr:"7.00" },
    { key:"education",     label:"Education / EdTech",       cr:"18", aov:"18000", ctr:"6.20" },
    { key:"professional",  label:"Professional Services",    cr:"20", aov:"50000", ctr:"6.50" },
    { key:"other_b2b",     label:"Other / Not Listed",       cr:null, aov:null,    ctr:null   },
  ],
};

function getIndustryBenchmarks(mode, industryKey) {
  const list = INDUSTRIES[mode];
  const ind = list.find(i => i.key === industryKey);
  if (!ind || !ind.cr) return null;
  return {
    label: ind.label,
    cr:  { value: ind.cr,  label: ind.cr  + "% -- " + ind.label },
    aov: { value: ind.aov, label: "$" + Number(ind.aov).toLocaleString() + " -- " + ind.label },
    ctr: { value: ind.ctr, label: ind.ctr + "% -- WordStream" },
  };
}

const BASE_BM = {
  b2c: {
    traffic:       { value:"2",    label:"2% MoM avg -- Campfire Labs" },
    ctr:           { value:"6.42", label:"6.42% overall avg -- WordStream" },
    cr:            { value:"2.92", label:"2.92% eCommerce avg -- Dynamic Yield by Mastercard" },
    aov:           { value:"150",  label:"$150 eCommerce avg -- Dynamic Yield by Mastercard" },
    aovImprovement:{ value:"5",    label:"5% -- contextual estimate" },
  },
  b2b: {
    traffic:       { value:"2",     label:"2% MoM avg -- Campfire Labs" },
    stl:           { value:"3",     label:"3% session-to-lead -- Unbounce / HubSpot" },
    ctr:           { value:"6.82",  label:"6.82% B2B tech -- WordStream / Firebrand" },
    cr:            { value:"21",    label:"21% avg B2B win rate -- HubSpot 2024" },
    aov:           { value:"26265", label:"$26,265 median ACV -- 2025 B2B SaaS Benchmarks" },
    aovImprovement:{ value:"5",     label:"5% -- contextual estimate" },
  },
};

function getActiveBM(mode, industryKey) {
  const base = { ...BASE_BM[mode] };
  const ov = getIndustryBenchmarks(mode, industryKey);
  if (!ov) return base;
  if (ov.cr)  base.cr  = ov.cr;
  if (ov.aov) base.aov = ov.aov;
  if (ov.ctr) base.ctr = ov.ctr;
  return base;
}

const BASELINE_DEFS = (mode) => [
  { key:"sessions", label:"Monthly Sessions", placeholder:"e.g. 50,000" },
  ...(mode === "b2b" ? [{ key:"stl", label:"Session-to-Lead Rate (%)", placeholder:"e.g. 3" }] : []),
  { key:"ctr", label: mode === "b2b" ? "Lead-to-Opportunity Rate (%)" : "Click-Through Rate (%)", placeholder:"e.g. 6.42" },
  { key:"cr",  label: mode === "b2b" ? "Win Rate (%)" : "Conversion Rate (%)", placeholder:"e.g. 2.92" },
  { key:"aov", label: mode === "b2b" ? "Avg Contract Value ($)" : "Avg Order Value ($)", placeholder:"e.g. 150" },
];

const LEVER_DEFS = (mode) => mode === "b2b" ? [
  { key:"traffic", label:"Improve Session Volume (%)", placeholder:"e.g. 10" },
  { key:"stl",     label:"Session-to-Lead Rate (%)",   placeholder:"e.g. 3" },
] : [
  { key:"traffic",        label:"Improve Traffic (%)",      placeholder:"e.g. 10" },
  { key:"ctr",            label:"Click-Through Rate (%)",    placeholder:"e.g. 6.42" },
  { key:"cr",             label:"Conversion Rate (%)",       placeholder:"e.g. 2.92" },
  { key:"aovImprovement", label:"AOV Improvement Goal (%)",  placeholder:"e.g. 5" },
];

const ROW_DEFS = (mode) => [
  { key:"annualSessions",     label:"Annual Sessions",                                              fmt:fmtNum },
  { key:"newTraffic",         label: mode === "b2b" ? "New Session Volume" : "New Traffic",         fmt:fmtNum },
  ...(mode === "b2b" ? [{ key:"totalLeads", label:"Total Leads (Session-to-Lead)", fmt:fmtNum }] : []),
  { key:"totalClickthroughs", label: mode === "b2b" ? "Total Opportunities" : "Total Click Throughs", fmt:fmtNum },
  { key:"totalConversions",   label: mode === "b2b" ? "Total Closed Deals" : "Total Conversions",   fmt:fmtNum },
  { key:"totalRevenue",       label:"Total Revenue",                                                 fmt:fmt$ },
  { key:"newAOV",             label: mode === "b2b" ? "New ACV (with Improvement)" : "New AOV (with Improvement)", fmt:fmt$ },
  { key:"potentialRevenue",   label:"Potential Revenue", fmt:fmt$, hi:true },
  { key:"trueUplift",         label:"Revenue Uplift",    fmt:fmt$, hi:true },
];

const SCENARIO_LABELS = ["Conservative","Expected","Ideal"];
const SCENARIO_COLORS = ["#3b82f6","#8b5cf6","#10b981"];

function fmt$(n)   { if (!n && n !== 0) return "--"; return "$" + Math.round(n).toLocaleString(); }
function fmtNum(n) { if (!n && n !== 0) return "--"; return Math.round(n).toLocaleString(); }
function fmtX(n,b) { if (!b || !n) return "--"; return (n/b).toFixed(2) + "x"; }

function calc(inputs, mode) {
  const ms             = parseFloat(inputs.sessions) || 0;
  const annualSessions = ms * 12;
  const trafficPct     = (parseFloat(inputs.traffic) || 0) / 100;
  const newTraffic     = annualSessions * (1 + trafficPct);
  const stlRate        = mode === "b2b" ? (parseFloat(inputs.stl) || 0) / 100 : 1;
  const totalLeads     = mode === "b2b" ? newTraffic * stlRate : newTraffic;
  const ctr            = (parseFloat(inputs.ctr) || 0) / 100;
  const totalClickthroughs = totalLeads * ctr;
  const cr             = (parseFloat(inputs.cr) || 0) / 100;
  const totalConversions   = totalClickthroughs * cr;
  const aov            = parseFloat(inputs.aov) || 0;
  const totalRevenue   = totalConversions * aov;
  const aovImprovePct  = (parseFloat(inputs.aovImprovement) || 0) / 100;
  const newAOV         = aov * (1 + aovImprovePct);
  const potentialRevenue = totalConversions * newAOV;
  const uplift         = potentialRevenue - totalRevenue;
  return { ms, annualSessions, trafficPct, newTraffic, stlRate, totalLeads, ctr, totalClickthroughs, cr, totalConversions, aov, totalRevenue, aovImprovePct, newAOV, potentialRevenue, uplift };
}

function defaultOutcomes(baseline, mode, optimizeOnly) {
  const trafficSteps = optimizeOnly ? [0, 0, 0] : [10, 15, 20];
  return SCENARIO_LABELS.map((_, i) => {
    const step   = [0.5, 0.75, 1.0][i];
    const baseCr  = parseFloat(baseline.cr)  || 0;
    const baseCtr = parseFloat(baseline.ctr) || 0;
    const baseStl = parseFloat(baseline.stl) || 0;
    if (mode === "b2c") {
      // Traffic: 10% / 15% / 20% -- sourced from Webflow customer outcomes (Attentive, Aspect, Oyster, SunWest, Wave)
      // CR uplift: +1pp / +4pp / +8pp absolute -- anchored to Forrester TEI (4pp Expected); Ideal directionally supported by Vanta, Samsara outcomes
      const crAdds = [1, 4, 8];
      return {
        sessions: baseline.sessions, traffic: String(trafficSteps[i]),
        ctr: baseline.ctr ? String(+(baseCtr * (1 + 0.05 * step)).toFixed(2)) : "",
        cr: String(+(baseCr + crAdds[i]).toFixed(2)),
        aov: baseline.aov, aovImprovement: ["1","3","5"][i],
      };
    } else {
      // B2B: Webflow influence ends when lead leaves the site.
      // Traffic: 10% / 15% / 20% -- sourced from Webflow customer outcomes
      // STL: +1pp / +4pp / +8pp absolute -- same methodology as B2C CR, Forrester TEI anchored
      // CTR (Lead-to-Opp), Win Rate, ACV improvement: locked to baseline -- downstream of Webflow's influence
      const stlAdds = [1, 4, 8];
      return {
        sessions: baseline.sessions, traffic: String(trafficSteps[i]),
        stl: String(+(baseStl + stlAdds[i]).toFixed(2)),
        ctr: baseline.ctr || "",
        cr:  baseline.cr  || "",
        aov: baseline.aov, aovImprovement: ["1","3","5"][i],
      };
    }
  });
}

// ---- CUSTOMER STORIES ----


const LOGO_URLS = {
  "21co":                 "https://dhygzobemt712.cloudfront.net/Web/logos/dark/21co.svg",
  "ABM":                  "https://dhygzobemt712.cloudfront.net/Web/logos/dark/abm.svg",
  "Aspect":               "https://dhygzobemt712.cloudfront.net/Web/logos/dark/aspect.svg",
  "Attentive":            "https://dhygzobemt712.cloudfront.net/Web/logos/dark/attentive.svg",
  "Awardco":              "https://dhygzobemt712.cloudfront.net/Web/logos/dark/awardco.svg",
  "Copy.ai":              "https://dhygzobemt712.cloudfront.net/Web/logos/dark/copy-ai.svg",
  "Dermalogica":          "https://dhygzobemt712.cloudfront.net/Web/logos/dark/dermalogica.svg",
  "Docusign":             "https://dhygzobemt712.cloudfront.net/Web/logos/dark/docusign.svg",
  "Dropbox":              "https://dhygzobemt712.cloudfront.net/Web/logos/dark/dropbox.svg",
  "Dropbox Sign":         "https://dhygzobemt712.cloudfront.net/Web/logos/dark/dropbox-sign.svg",
  "Fivetran":             "https://dhygzobemt712.cloudfront.net/Web/logos/dark/fivetran.svg",
  "Grubhub / Wondersauce":"https://dhygzobemt712.cloudfront.net/Web/logos/dark/grubhub.svg",
  "Healius":              "https://dhygzobemt712.cloudfront.net/Web/logos/dark/healius.svg",
  "Jasper":               "https://dhygzobemt712.cloudfront.net/Web/logos/dark/jasper.svg",
  "Kajabi":               "https://dhygzobemt712.cloudfront.net/Web/logos/dark/kajabi.svg",
  "L&C Mortgages":        "https://dhygzobemt712.cloudfront.net/Web/logos/dark/landc-mortgage.svg",
  "Lattice":              "https://dhygzobemt712.cloudfront.net/Web/logos/dark/lattice.svg",
  "LegalShield":          "https://dhygzobemt712.cloudfront.net/Web/logos/dark/legalshield.svg",
  "MURAL":                "https://dhygzobemt712.cloudfront.net/Web/logos/dark/mural.svg",
  "NCR":                  "https://dhygzobemt712.cloudfront.net/Web/logos/dark/ncr.svg",
  "Nursa":                "https://dhygzobemt712.cloudfront.net/Web/logos/dark/nursa.svg",
  "Orangetheory Fitness": "https://dhygzobemt712.cloudfront.net/Web/logos/dark/orangetheory.svg",
  "Oyster":               "https://dhygzobemt712.cloudfront.net/Web/logos/dark/oyster.svg",
  "Poetic":               "https://dhygzobemt712.cloudfront.net/Web/logos/dark/poetic.webp",
  "PushPress":            "https://dhygzobemt712.cloudfront.net/Web/logos/dark/pushpress.svg",
  "Rakuten":              "https://dhygzobemt712.cloudfront.net/Web/logos/dark/rakuten.svg",
  "Retool":               "https://dhygzobemt712.cloudfront.net/Web/logos/dark/retool.svg",
  "Samsara":              "https://dhygzobemt712.cloudfront.net/Web/logos/dark/samsara.svg",
  "Smaller Earth Group":  "https://dhygzobemt712.cloudfront.net/Web/logos/dark/smaller-earth-group.svg",
  "SmugMug":              "https://dhygzobemt712.cloudfront.net/Web/logos/dark/smugmug.svg",
  "Spin Master":          "https://dhygzobemt712.cloudfront.net/Web/logos/dark/spin-master.svg",
  "SunWest Credit Union": "https://dhygzobemt712.cloudfront.net/Web/logos/dark/sunwest.svg",
  "Typeform":             "https://dhygzobemt712.cloudfront.net/Web/logos/dark/typeform.svg",
  "VRIFY":                "https://dhygzobemt712.cloudfront.net/Web/logos/dark/vrify.svg",
  "Vanta":                "https://dhygzobemt712.cloudfront.net/Web/logos/dark/vanta.svg",
  "Verifone":             "https://dhygzobemt712.cloudfront.net/Web/logos/dark/verifone.svg",
  "Verndale":             "https://dhygzobemt712.cloudfront.net/Web/logos/dark/verndale.svg",
  "Walker & Dunlop":      "https://dhygzobemt712.cloudfront.net/Web/logos/dark/walker-dunlop.svg",
  "Waste Connections":    "https://dhygzobemt712.cloudfront.net/Web/logos/dark/waste-connections.svg",
  "Wave":                 "https://dhygzobemt712.cloudfront.net/Web/logos/dark/wave.svg",
  "dormakaba":            "https://dhygzobemt712.cloudfront.net/Web/logos/dark/dormakaba.svg",
};

const LOGO_DOMAINS = {
  "Waste Connections":"wasteconnections.com","Samsara":"samsara.com","Awardco":"award.co",
  "LegalShield":"legalshield.com","Dermalogica":"dermalogica.com","Aspect":"aspect.com",
  "Copy.ai":"copy.ai","VRIFY":"vrify.com","Retool":"retool.com","Dropbox":"dropbox.com",
  "Typeform":"typeform.com","Walker & Dunlop":"walkerdunlop.com","Docusign":"docusign.com",
  "Orangetheory Fitness":"orangetheory.com","21co":"21.co","Vanta":"vanta.com",
  "Jasper":"jasper.ai","Nursa":"nursa.com","Oyster":"oysterhr.com",
  "Dropbox Sign":"hellosign.com","SunWest Credit Union":"sunwestfcu.org",
  "HelloSign":"hellosign.com","Rakuten":"rakuten.com","Grubhub / Wondersauce":"grubhub.com",
  "Attentive":"attentive.com","MURAL":"mural.co","SmugMug":"smugmug.com",
  "Wave":"waveapps.com","Impact Dog Crates":"impactdogcrates.com","Code42":"code42.com",
  "Smaller Earth Group":"smallerearth.com","Kajabi":"kajabi.com","Fivetran":"fivetran.com",
  "Bench Accounting":"bench.co","LaserAway":"laseraway.com","Industrious":"industriousoffice.com",
  "Spin Master":"spinmaster.com","L&C Mortgages":"lcplc.co.uk","Healius":"healius.com.au",
  "Poetic":"poetic.com","PushPress":"pushpress.com","Verifone":"verifone.com",
  "ABM":"abm.com","Verndale":"verndale.com","Lattice":"lattice.com",
  "NCR":"ncr.com","dormakaba":"dormakaba.com",
};

function logoUrl(name) {
  const domain = LOGO_DOMAINS[name];
  if (!domain) return null;
  return "https://www.google.com/s2/favicons?domain=" + domain + "&sz=64";
}


const STORIES = [
  {name:"Waste Connections",industry:"Environmental Services",mode:"b2b",tags:["conversion","leads","revenue"],headline:"36% conversion lift from a single A/B test",quote:"Webflow gives us the platform we always hoped for: fast, stable, and built to scale across hundreds of sites.",url:"https://webflow.com/customers/waste-connections"},
  {name:"Samsara",industry:"Software",mode:"b2b",tags:["conversion","leads"],headline:"50% lift in conversion rate from on-page form experiment",quote:"",url:"https://webflow.com/customers/samsara"},
  {name:"Awardco",industry:"Software",mode:"b2b",tags:["conversion","traffic"],headline:"2x increase in conversion rate",quote:"Every deal touches the website at some point. It's the front door to our pipeline.",url:"https://webflow.com/customers/awardco"},
  {name:"LegalShield",industry:"Legal",mode:"b2b",tags:["conversion"],headline:"12pt increase in conversion",quote:"What excites me most about Webflow is the speed and freedom for marketing to experiment independently.",url:"https://webflow.com/customers/legalshield"},
  {name:"Dermalogica",industry:"Consumer Goods",mode:"b2c",tags:["conversion","revenue"],headline:"100% lift on adding items to bag w/ subscription",quote:"",url:"https://webflow.com/customers/dermalogica"},
  {name:"Aspect",industry:"Software",mode:"b2b",tags:["conversion","traffic"],headline:"2X increase in conversion rate",quote:"With Webflow's WXP, we have all the enterprise-grade features we need.",url:"https://webflow.com/customers/aspect"},
  {name:"Copy.ai",industry:"Software",mode:"b2b",tags:["leads","traffic"],headline:"$4M+ in pipeline attributed to organic content",quote:"Switching to Webflow Enterprise gave us really powerful support.",url:"https://webflow.com/customers/copy-ai"},
  {name:"VRIFY",industry:"Software",mode:"b2b",tags:["leads","traffic"],headline:"3.6x more demos booked",quote:"Our marketing site has become a dynamic engine powering our go-to-market strategy.",url:"https://webflow.com/customers/vrify"},
  {name:"Retool",industry:"Software",mode:"b2b",tags:["leads"],headline:"70% increase in demo bookings from tests",quote:"With Webflow Optimize, we've embraced a test-and-learn mindset.",url:"https://webflow.com/customers/retool"},
  {name:"Dropbox",industry:"Software",mode:"b2b",tags:[],headline:"2x more interactivity on webpages",quote:"The brand site can tell Dropbox's story in a way that feels alive and uniquely engaging.",url:"https://webflow.com/customers/dropbox"},
  {name:"Typeform",industry:"Software",mode:"b2b",tags:[],headline:"98% improvement in technical SEO score",quote:"Our website is one of the biggest growth levers for Typeform.",url:"https://webflow.com/customers/typeform"},
  {name:"Walker & Dunlop",industry:"Finance / Fintech",mode:"b2b",tags:["traffic"],headline:"56% increase in form fills",quote:"Webflow empowers us to strip away technical complexity and iterate quickly.",url:"https://webflow.com/customers/walker-dunlop"},
  {name:"Docusign",industry:"Software",mode:"b2b",tags:["traffic"],headline:"1,170% increase in traffic YoY",quote:"Webflow doesn't just allow you to work faster and easier, but differently.",url:"https://webflow.com/customers/docusign"},
  {name:"Orangetheory Fitness",industry:"Health/Fitness/Wellness",mode:"b2b",tags:[],headline:"4x improvement in site performance",quote:"",url:"https://webflow.com/customers/orangetheory"},
  {name:"21co",industry:"",mode:"both",tags:[],headline:"61% faster load times",quote:"",url:null},
  {name:"Vanta",industry:"Security",mode:"b2b",tags:["traffic"],headline:"120% increase in web conversions",quote:"We needed a true enterprise-grade solution -- Webflow delivered.",url:"https://webflow.com/customers/vanta"},
  {name:"Jasper",industry:"Software",mode:"b2b",tags:["leads"],headline:"62% increase in demo requests leading to more SQLs",quote:"Your website is the gateway to your business.",url:"https://webflow.com/customers/jasper"},
  {name:"Nursa",industry:"Healthcare",mode:"b2b",tags:[],headline:">70% increase in website speed",quote:"The biggest value driver for us is speed.",url:"https://webflow.com/customers/nursa"},
  {name:"Oyster",industry:"Software",mode:"b2b",tags:["traffic"],headline:"136% increase in organic blog traffic YoY",quote:"Our Enterprise Account Team has been integral in maximizing our ROI.",url:"https://webflow.com/customers/oyster"},
  {name:"Dropbox Sign",industry:"Software",mode:"b2b",tags:[],headline:">2x increase in content production and downloads",quote:"We can now push changes or bring out a new feature in a week instead of a month.",url:"https://webflow.com/customers/dropbox-sign"},
  {name:"SunWest Credit Union",industry:"Banking",mode:"b2b",tags:["traffic"],headline:"164% increase in organic traffic",quote:"Webflow ticked all the boxes -- easy last-minute changes, design control, everything.",url:"https://webflow.com/customers/sunwest-credit-union"},
  {name:"HelloSign",industry:"Software",mode:"b2b",tags:[],headline:"130% faster page loads",quote:"",url:"https://webflow.com/customers/hellosign"},
  {name:"Rakuten",industry:"Ecommerce",mode:"b2c",tags:["traffic"],headline:"12.7% increase in pageviews",quote:"My team can make changes in 20 minutes that would have taken a programmer 4-5 hours.",url:"https://webflow.com/customers/rakuten"},
  {name:"Grubhub / Wondersauce",industry:"",mode:"both",tags:[],headline:"11k users/minute",quote:"",url:"https://webflow.com/customers/grubhub"},
  {name:"Attentive",industry:"Software",mode:"b2b",tags:["traffic"],headline:"27% traffic increase one week post-launch",quote:"No engineers needed. The freedom and flexibility we gained through Webflow was invaluable.",url:"https://webflow.com/customers/attentive"},
  {name:"MURAL",industry:"Software",mode:"b2b",tags:["conversion","revenue"],headline:"2x increase in free trial conversion rate",quote:"We can get feedback and make adjustments all in the same week.",url:"https://webflow.com/customers/mural"},
  {name:"SmugMug",industry:"Software",mode:"b2b",tags:["ctr"],headline:"18% increase in clickthrough rate",quote:"We couldn't experiment in an agile way with our old timeframes.",url:"https://webflow.com/customers/smugmug"},
  {name:"Wave",industry:"Finance / Fintech",mode:"b2b",tags:["conversion","traffic"],headline:"4-21% increase in organic traffic to key converting pages",quote:"Webflow has been extremely helpful for granting marketing team members access to make updates.",url:"https://webflow.com/customers/wave"},
  {name:"Impact Dog Crates",industry:"",mode:"both",tags:["conversion"],headline:"2X increase in conversion rate",quote:"Webflow Optimize automatically shows the right variations to the right user.",url:"https://webflow.com/customers/impact-dog-crates"},
  {name:"Code42",industry:"",mode:"both",tags:["conversion"],headline:"15% conversion rate increase",quote:"",url:"https://webflow.com/customers/code42"},
  {name:"Smaller Earth Group",industry:"Hospitality",mode:"b2c",tags:[],headline:"92% International SEO score",quote:"We can ship fully localized web experiences faster while saving on developer resources.",url:"https://webflow.com/customers/smaller-earth-group"},
  {name:"Kajabi",industry:"Software",mode:"b2b",tags:["conversion"],headline:"20% increase in trial conversions",quote:"Our engineering team is no longer the gatekeeper to growing Kajabi's web presence.",url:"https://webflow.com/customers/kajabi"},
  {name:"Fivetran",industry:"Software",mode:"b2b",tags:[],headline:"4x production increase of SEO articles",quote:"Our criteria for enterprise-grade security and marketing autonomy were met with Webflow.",url:"https://webflow.com/customers/fivetran"},
  {name:"Bench Accounting",industry:"",mode:"both",tags:["leads"],headline:"3x increase in page creation leading to higher SEO",quote:"",url:null},
  {name:"LaserAway",industry:"",mode:"both",tags:[],headline:"200% average lift on core pages",quote:"",url:"https://webflow.com/customers/laseraway"},
  {name:"Industrious",industry:"",mode:"both",tags:["leads"],headline:"12% lift in lead goal",quote:"Webflow Optimize allows us to create living, breathing website experiences.",url:"https://webflow.com/customers/industrious"},
  {name:"Spin Master",industry:"Manufacturing",mode:"b2b",tags:["traffic"],headline:"400% increase in organic search volume",quote:"Webflow Enterprise fills expertise gaps without additional headcount.",url:"https://webflow.com/customers/spin-master"},
  {name:"L&C Mortgages",industry:"Finance / Fintech",mode:"b2b",tags:["conversion"],headline:"7% increase in conversion rate",quote:"Webflow puts us in control of our growth.",url:"https://webflow.com/customers/lc-mortgages"},
  {name:"Healius",industry:"Healthcare",mode:"b2b",tags:[],headline:"55% improvement in SEO health score",quote:"Webflow transformed our operations: peace of mind and focus on reaching patients.",url:"https://webflow.com/customers/healius"},
  {name:"Poetic",industry:"Agency",mode:"b2b",tags:[],headline:"51% increase in website users",quote:"",url:"https://webflow.com/customers/poetic"},
  {name:"PushPress",industry:"Health/Fitness/Wellness",mode:"b2b",tags:["leads","conversion"],headline:"57% increase in client site conversion",quote:"With Webflow, we created a system that delivers fast, fully branded websites built to convert.",url:"https://webflow.com/customers/pushpress"},
  {name:"Verifone",industry:"Finance / Fintech",mode:"b2b",tags:[],headline:"9x faster execution",quote:"Webflow helped us prove that marketing can lead transformation.",url:"https://webflow.com/customers/verifone"},
  {name:"ABM",industry:"Business Services",mode:"b2b",tags:["leads"],headline:"$200 million in new pipeline generated post-site launch",quote:"Webflow empowers our team to adapt and innovate quickly.",url:"https://webflow.com/customers/abm"},
  {name:"Verndale",industry:"Agency",mode:"b2b",tags:[],headline:"44% faster project timelines",quote:"",url:"https://webflow.com/customers/verndale"},
  {name:"Lattice",industry:"Software",mode:"b2b",tags:[],headline:"2 days to launch new web experiences vs. 2 weeks",quote:"Now we can actually build what my team designs, pixel for pixel.",url:"https://webflow.com/customers/lattice"},
  {name:"NCR",industry:"Finance / Fintech",mode:"b2b",tags:[],headline:"3x faster time to launch",quote:"Webflow eliminates the traditionally gated processes of web development.",url:"https://webflow.com/customers/ncr"},
  {name:"dormakaba",industry:"Security",mode:"b2b",tags:[],headline:"4x faster web builds",quote:"Webflow lets us reallocate budget from maintaining the site to promoting our offerings.",url:"https://webflow.com/customers/dormakaba"},
];

const INDUSTRY_MATCH = {
  saas:["Software","Security","Agency","Business Services","Environmental Services","Legal"],
  agency:["Agency"],manufacturing:["Manufacturing"],fintech:["Finance / Fintech","Banking"],
  healthcare:["Healthcare","Health/Fitness/Wellness"],logistics:["Logistics / Supply Chain"],
  media:["Media / Publishing"],education:["Education / EdTech"],
  professional:["Professional Services","Business Services"],
  fashion:["Consumer Goods"],luxury:["Consumer Goods"],beauty:["Consumer Goods"],
  food:["Food & Beverage"],home:["Consumer Goods"],pet:["Consumer Goods"],
  retail:["Ecommerce","Consumer Goods"],ecommerce:["Ecommerce","Consumer Goods"],
  consumer:["Consumer Goods"],
};

function pickStories(mode, industryKey, outcomes) {
  const activeTags = new Set();
  if (outcomes) {
    outcomes.forEach(o => {
      if (parseFloat(o.cr)  > 0) activeTags.add("conversion");
      if (parseFloat(o.ctr) > 0) activeTags.add(mode === "b2b" ? "leads" : "ctr");
      if (parseFloat(o.stl) > 0) activeTags.add("leads");
      if (parseFloat(o.traffic) > 0) activeTags.add("traffic");
      if (parseFloat(o.aovImprovement) > 0) activeTags.add("revenue");
    });
  }
  const matchInds = INDUSTRY_MATCH[industryKey] || [];
  function score(s) {
    let sc = 0;
    if (s.mode === mode) sc += 10; else if (s.mode === "both") sc += 5; else sc -= 20;
    if (matchInds.some(ind => s.industry.includes(ind))) sc += 8;
    s.tags.forEach(t => { if (activeTags.has(t)) sc += 4; });
    if (s.quote) sc += 1;
    return sc;
  }
  return [...STORIES]
    .filter(s => s.mode === mode || s.mode === "both")
    .map(s => ({ ...s, _score: score(s) }))
    .sort((a,b) => b._score - a._score)
    .slice(0, 2);
}

// ---- FORMATTERS ----

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{ background:"#1e1b4b", border:"1px solid rgba(255,255,255,0.15)", borderRadius:"10px", padding:"12px 16px" }}>
      <div style={{ fontWeight:700, color:"#e2e8f0", marginBottom:"4px" }}>{label}</div>
      <div style={{ color:payload[0].color || "#fff", fontWeight:600, fontSize:"16px" }}>{fmt$(payload[0].value)}</div>
    </div>
  );
};

// ---- WEBFLOW LOGO ----

const WebflowLogo = () => (
  <div style={{ display:"flex", alignItems:"center", gap:"9px" }}>
    <svg width="28" height="18" viewBox="0 0 90 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M66.7 0C56.6 0 48.8 6.7 46.2 15.8C43 7.1 36.1 1.3 27 0.2V22.2C27 22.2 22.1 0 0 0V60H18V37.8C18 37.8 22.5 60 44.8 60V38.2C44.8 38.2 49.4 60 72 60H90V0H66.7Z" fill="#146EF5"/>
    </svg>
    <span style={{ fontWeight:800, fontSize:"15px", color:"#fff", letterSpacing:"-0.3px" }}>Webflow</span>
  </div>
);

// ---- PDF ----

function downloadPDF(companyName, industryLabel, mode, baseline, outcomes, valueStatement) {
  const script = document.createElement("script");
  script.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
  script.onload = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation:"landscape", unit:"pt", format:"letter" });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const baseR = calc(baseline, mode);
    baseR.trueUplift = 0;
    const outR  = outcomes.map(o => {
      const r = calc(o, mode);
      r.trueUplift = r.potentialRevenue - baseR.potentialRevenue;
      return r;
    });

    doc.setFillColor(10,10,26); doc.rect(0,0,W,H,"F");
    doc.setFillColor(18,16,46); doc.rect(0,0,W,68,"F");
    doc.setFont("helvetica","bold"); doc.setFontSize(18); doc.setTextColor(20,110,245);
    doc.text("Webflow",40,30);
    doc.setFontSize(10); doc.setTextColor(255,255,255);
    doc.text("Revenue Performance Uplift Projection (1 year)",40,54);
    doc.setFont("helvetica","normal"); doc.setFontSize(9); doc.setTextColor(148,163,184);
    const dateStr = new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"});
    doc.text(companyName||"--",W-40,28,{align:"right"});
    if (industryLabel) { doc.setTextColor(16,185,129); doc.text(industryLabel,W-40,42,{align:"right"}); }
    doc.setTextColor(100,116,139); doc.text(dateStr,W-40,58,{align:"right"});

    // Value statement on PDF — constrained to page width with 50pt margins each side
    let cardY = 80;
    if (valueStatement && valueStatement.trim()) {
      const vsMaxW = W - 100; // 50pt margin each side
      const vsLineH = 13;
      doc.setFont("helvetica","normal"); doc.setFontSize(10.5);
      const vsLines = doc.splitTextToSize(valueStatement.trim(), vsMaxW);
      const maxLines = Math.min(vsLines.length, 8); // cap at 8 lines to leave room for content
      const vsH = maxLines * vsLineH + 22;
      doc.setFillColor(14,12,40); doc.rect(40,68,W-80,vsH,"F");
      doc.setTextColor(226,232,240);
      vsLines.slice(0,maxLines).forEach((line,li) => {
        doc.text(line, 50, 80 + li*vsLineH);
      });
      if (vsLines.length > maxLines) {
        // indicate truncation
        doc.setFontSize(8); doc.setTextColor(100,116,139);
        doc.text("(value statement truncated — see full version in tool)", 50, 80 + maxLines*vsLineH);
      }
      cardY = 68 + vsH + 8;
    }

    const scenarios = [
      {label:"Baseline",    result:baseR,    color:[107,114,128]},
      {label:"Conservative",result:outR[0],  color:[59,130,246]},
      {label:"Expected",    result:outR[1],  color:[139,92,246]},
      {label:"Ideal",       result:outR[2],  color:[16,185,129]},
    ];
    const cardW = (W-80-36)/4;
    scenarios.forEach((s,i) => {
      const x = 40+i*(cardW+12);
      doc.setFillColor(20,18,50); doc.roundedRect(x,cardY,cardW,82,5,5,"F");
      doc.setFillColor(...s.color); doc.rect(x,cardY,cardW,3,"F");
      doc.setFont("helvetica","bold"); doc.setFontSize(7); doc.setTextColor(...s.color);
      doc.text(s.label.toUpperCase(),x+10,cardY+16);
      doc.setFontSize(15); doc.setTextColor(255,255,255);
      doc.text(fmt$(s.result.potentialRevenue),x+10,cardY+38);
      doc.setFont("helvetica","normal"); doc.setFontSize(7.5); doc.setTextColor(100,116,139);
      doc.text(i===0?"Current Revenue Baseline":"Potential Revenue",x+10,cardY+52);
      if (i>0 && baseR.potentialRevenue) {
        doc.setTextColor(...s.color);
        doc.text(fmtX(s.result.potentialRevenue,baseR.potentialRevenue)+" vs baseline",x+10,cardY+65);
      }
    });

    const tY = cardY+94; const labelW = 190; const colW = (W-80-labelW)/4;
    const rowDefs = ROW_DEFS(mode);
    doc.setFillColor(28,25,60); doc.rect(40,tY,W-80,20,"F");
    doc.setFont("helvetica","bold"); doc.setFontSize(7.5); doc.setTextColor(148,163,184);
    doc.text("METRIC",50,tY+14);
    scenarios.forEach((s,i) => {
      doc.setTextColor(...s.color);
      doc.text(s.label.toUpperCase(),40+labelW+i*colW+colW/2,tY+14,{align:"center"});
    });
    rowDefs.forEach((row,ri) => {
      const ry = tY+20+ri*20;
      doc.setFillColor(ri%2===0?14:18,ri%2===0?14:16,ri%2===0?32:40);
      if (row.hi) doc.setFillColor(28,20,65);
      doc.rect(40,ry,W-80,20,"F");
      doc.setFont("helvetica",row.hi?"bold":"normal"); doc.setFontSize(7.5);
      doc.setTextColor(row.hi?196:148,row.hi?181:163,row.hi?253:184);
      doc.text(row.label,50,ry+14);
      [baseR,...outR].forEach((r,i) => {
        doc.setTextColor(row.hi?scenarios[i].color[0]:226,row.hi?scenarios[i].color[1]:232,row.hi?scenarios[i].color[2]:240);
        doc.text(row.fmt(r[row.key]),40+labelW+i*colW+colW/2,ry+14,{align:"center"});
      });
    });
    const gY = tY+20+rowDefs.length*20;
    doc.setFillColor(14,45,32); doc.rect(40,gY,W-80,20,"F");
    doc.setFont("helvetica","bold"); doc.setFontSize(7.5); doc.setTextColor(110,231,183);
    doc.text("GROWTH V. BASE",50,gY+14);
    scenarios.forEach((s,i) => {
      doc.setTextColor(...s.color);
      doc.text(fmtX(s.result.potentialRevenue,baseR.potentialRevenue),40+labelW+i*colW+colW/2,gY+14,{align:"center"});
    });

    // ---- CUSTOMER STORIES on page 1 ----
    const storyData = [
      ...outcomes ? [{name:"Waste Connections",headline:"36% conversion lift from a single A/B test",url:"waste-connections"},
      {name:"Samsara",headline:"50% lift in conversion rate",url:"samsara"},
      {name:"Vanta",headline:"120% increase in web conversions",url:"vanta"},
      {name:"Awardco",headline:"2x increase in conversion rate",url:"awardco"},
      {name:"Attentive",headline:"27% traffic increase post-launch",url:"attentive"},
      {name:"Docusign",headline:"1,170% increase in traffic YoY",url:"docusign"}] : []
    ];
    // Pick 2 stories matching mode
    const modeStories = pickStories(mode, "", outcomes).slice(0,2);
    const stY = gY + 28;
    const stAvail = H - 26 - stY; // space before footer
    if (modeStories.length > 0 && stAvail > 50) {
      doc.setFont("helvetica","bold"); doc.setFontSize(7); doc.setTextColor(167,139,250);
      doc.text("CUSTOMER OUTCOMES",50,stY+10);
      const stColW = (W-80)/2 - 6;
      modeStories.forEach((s,i) => {
        const sx = 40 + i*(stColW+12);
        doc.setFillColor(20,18,50); doc.rect(sx,stY+16,stColW,36,"F");
        doc.setFont("helvetica","bold"); doc.setFontSize(7.5); doc.setTextColor(196,181,253);
        doc.text(s.name, sx+10, stY+28);
        doc.setFont("helvetica","normal"); doc.setFontSize(7); doc.setTextColor(148,163,184);
        const hlLines = doc.splitTextToSize(s.headline, stColW-20);
        hlLines.slice(0,2).forEach((l,li) => doc.text(l, sx+10, stY+38+li*9));
        if (s.url) {
          doc.setTextColor(20,110,245);
          doc.textWithLink("Read the story here", sx+10, stY+50, { url: s.url });
        }
      });
    }

    // ---- PAGE 2: MATH + BENCHMARKS ----
    doc.addPage();
    doc.setFillColor(10,10,26); doc.rect(0,0,W,H,"F");
    doc.setFillColor(18,16,46); doc.rect(0,0,W,36,"F");
    doc.setFont("helvetica","bold"); doc.setFontSize(9); doc.setTextColor(167,139,250);
    doc.text("CALCULATION METHODOLOGY & BENCHMARK SOURCES",40,22);
    doc.setFont("helvetica","normal"); doc.setFontSize(7); doc.setTextColor(100,116,139);
    doc.text(companyName||"",W-40,22,{align:"right"});
    const sectY = 44;

    // Section header
    doc.setFillColor(20,18,50); doc.rect(40,sectY,W-80,18,"F");
    doc.setFont("helvetica","bold"); doc.setFontSize(7.5); doc.setTextColor(167,139,250);
    doc.text("CALCULATION METHODOLOGY",50,sectY+12);

    // Formula rows — label | formula | Baseline | Conservative | Expected | Ideal
    const fmtPct = (n) => n ? (parseFloat(n)).toFixed(2)+"%" : "--";
    const allR = [baseR,...outR];
    const allInputs = [baseline,...(outcomes||[])];
    const formulaRows = [
      {
        label: mode==="b2b" ? "Session-to-Lead Rate" : "Improve Traffic (%)",
        formula: mode==="b2b" ? "Input" : "Input",
        vals: allInputs.map(o => mode==="b2b" ? fmtPct(o.stl) : fmtPct(o.traffic)),
      },
      {
        label: "New Traffic",
        formula: "Annual Sessions x (1 + Traffic %)",
        vals: allR.map(r => fmtNum(r.newTraffic)),
      },
      ...(mode==="b2b" ? [{
        label: "Session-to-Lead Rate",
        formula: "New Traffic x STL Rate",
        vals: allR.map(r => fmtNum(r.totalLeads)),
      }] : []),
      {
        label: mode==="b2b" ? "Lead-to-Opp Rate" : "Click-Through Rate",
        formula: mode==="b2b" ? "Input (held at baseline)" : "Input",
        vals: allInputs.map(o => fmtPct(o.ctr)),
      },
      {
        label: mode==="b2b" ? "Total Opportunities" : "Total Click Throughs",
        formula: mode==="b2b" ? "Total Leads x Lead-to-Opp Rate" : "New Traffic x CTR",
        vals: allR.map(r => fmtNum(r.totalClickthroughs)),
      },
      {
        label: mode==="b2b" ? "Win Rate" : "Conversion Rate",
        formula: mode==="b2b" ? "Input (held at baseline)" : "Input",
        vals: allInputs.map(o => fmtPct(o.cr)),
      },
      {
        label: mode==="b2b" ? "Total Closed Deals" : "Total Conversions",
        formula: mode==="b2b" ? "Total Opps x Win Rate" : "Click Throughs x CR",
        vals: allR.map(r => fmtNum(r.totalConversions)),
      },
      {
        label: mode==="b2b" ? "ACV Improvement" : "AOV Improvement",
        formula: "Input",
        vals: allInputs.map(o => fmtPct(o.aovImprovement)),
      },
      {
        label: mode==="b2b" ? "New ACV" : "New AOV",
        formula: mode==="b2b" ? "ACV x (1 + Improvement %)" : "AOV x (1 + Improvement %)",
        vals: allR.map(r => fmt$(r.newAOV)),
      },
      {
        label: "Potential Revenue",
        formula: mode==="b2b" ? "Closed Deals x New ACV" : "Conversions x New AOV",
        vals: allR.map(r => fmt$(r.potentialRevenue)),
        hi: true,
      },
      {
        label: "Revenue Uplift vs Baseline",
        formula: "Potential Revenue - Baseline Potential Revenue",
        vals: allR.map(r => fmt$(r.trueUplift)),
        hi: true,
      },
    ];

    const fColW = 140; const fLabelW = 130; const fValW = (W-80-fLabelW-fColW)/4;
    // Formula table header
    const fHdrY = sectY+18;
    doc.setFillColor(24,22,55); doc.rect(40,fHdrY,W-80,16,"F");
    doc.setFont("helvetica","bold"); doc.setFontSize(6.5); doc.setTextColor(100,116,139);
    doc.text("METRIC",50,fHdrY+11);
    doc.text("FORMULA",50+fLabelW,fHdrY+11);
    ["Baseline","Conservative","Expected","Ideal"].forEach((l,i) => {
      doc.setTextColor(...scenarios[i].color);
      doc.text(l.toUpperCase(),50+fLabelW+fColW+i*fValW+fValW/2,fHdrY+11,{align:"center"});
    });

    formulaRows.forEach((row,ri) => {
      const ry2 = fHdrY+16+ri*16;
      doc.setFillColor(row.hi?28:ri%2===0?13:17, row.hi?20:ri%2===0?13:16, row.hi?65:ri%2===0?30:38);
      doc.rect(40,ry2,W-80,16,"F");
      doc.setFont("helvetica",row.hi?"bold":"normal"); doc.setFontSize(6.5);
      doc.setTextColor(row.hi?196:148,row.hi?181:163,row.hi?253:184);
      doc.text(row.label,50,ry2+11);
      doc.setTextColor(row.hi?196:100,row.hi?181:116,row.hi?253:139);
      doc.text(row.formula,50+fLabelW,ry2+11);
      row.vals.forEach((v,i) => {
        doc.setTextColor(row.hi?scenarios[i].color[0]:200,row.hi?scenarios[i].color[1]:200,row.hi?scenarios[i].color[2]:210);
        doc.text(v,50+fLabelW+fColW+i*fValW+fValW/2,ry2+11,{align:"center"});
      });
    });

    // Benchmark sources
    const bmY = fHdrY+16+formulaRows.length*16+10;
    doc.setFont("helvetica","bold"); doc.setFontSize(6.5); doc.setTextColor(167,139,250);
    doc.text("BENCHMARK SOURCES",50,bmY);
    const bmSources = mode==="b2b" ? [
      "Traffic +15% (Expected): Webflow customer outcomes -- Attentive 27%, Aspect 52%, Oyster 136%, SunWest 164%, Wave 21%",
      "STL / CR +4pp (Expected): Forrester TEI of Webflow, Sep 2024 -- 0.5% sales lift, 30% Webflow-attributed",
      "Lead-to-Opp Rate: " + (baseline.ctr||"--") + "% -- held at customer baseline (outside Webflow influence)",
      "Win Rate: " + (baseline.cr||"--") + "% -- held at customer baseline (outside Webflow influence)",
      "ACV: Dynamic Yield by Mastercard / 2025 B2B SaaS Funnel Benchmarks",
      "CTR benchmark: WordStream / Firebrand -- B2B tech avg 6.82%",
    ] : [
      "Traffic +15% (Expected): Webflow customer outcomes -- Attentive 27%, Aspect 52%, Oyster 136%, SunWest 164%, Wave 21%",
      "CR +4pp (Expected): Forrester TEI of Webflow, Sep 2024 -- 0.5% sales lift, 30% Webflow-attributed",
      "CTR benchmark: WordStream -- overall avg 6.42%",
      "AOV benchmark: Dynamic Yield by Mastercard -- industry vertical averages",
      "Ideal CR/CTR (+8pp): directionally supported by Vanta (120% conversion lift), Samsara (57%)",
    ];
    doc.setFont("helvetica","normal"); doc.setFontSize(6.5); doc.setTextColor(100,116,139);
    bmSources.forEach((line,i) => {
      doc.text("* " + line, 50, bmY+10+(i*10));
    });

    // Footer
    doc.setFillColor(18,16,46); doc.rect(0,H-26,W,26,"F");
    doc.setFont("helvetica","normal"); doc.setFontSize(6.5); doc.setTextColor(71,85,105);
    doc.text("Generated by Webflow Value Consulting | Benchmarks: Dynamic Yield by Mastercard, WordStream, HubSpot 2024, Campfire Labs, Forrester TEI of Webflow Sep 2024",40,H-10);
    // Use blob URL for sandbox-compatible download
    const pdfBlob = doc.output("blob");
    const blobUrl = URL.createObjectURL(pdfBlob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = "Webflow-ROI-" + (companyName||"Projection").replace(/\s+/g,"-") + ".pdf";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  };
  script.onerror = () => { alert("PDF library failed to load. Please check your connection."); };
  document.head.appendChild(script);
}

// ---- WEBHOOK ----

const ZAPIER_WEBHOOK = import.meta.env.PUBLIC_ZAPIER_WEBHOOK ?? '';

function fireWebhook(mode, companyName, industryKey, baseline, bmUsed) {
  // Build payload — only include fields the rep entered manually (not via Benchmark button)
  const payload = {
    timestamp:   new Date().toISOString(),
    mode,
    companyName,
    industry:    industryKey,
  };

  // Baseline fields — only include if NOT populated via benchmark
  const fields = mode === 'b2b'
    ? ['sessions','stl','ctr','cr','aov']
    : ['sessions','ctr','cr','aov'];

  fields.forEach(key => {
    if (baseline[key] && !bmUsed[key]) {
      payload[key] = baseline[key];
    }
  });

  // Only fire if at least one customer-entered data point exists
  const hasCustomerData = fields.some(key => baseline[key] && !bmUsed[key]);
  if (!hasCustomerData) return;

  fetch(ZAPIER_WEBHOOK, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(() => {
    // Silent fail — never interrupt user flow
  });
}

// ---- HEADER ----

function Header({ mode, setMode, screen, onBack, onDownload, onPrepareLeaveBehind }) {
  return (
    <div style={{ background:"rgba(255,255,255,0.04)", borderBottom:"1px solid rgba(255,255,255,0.08)", padding:"15px 28px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"10px" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"14px" }}>
        {screen !== "company" && (
          <button onClick={onBack} style={{ background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:"8px", color:"#94a3b8", cursor:"pointer", padding:"6px 13px", fontSize:"12px", fontWeight:600 }}>Back</button>
        )}
        <WebflowLogo />
        <div style={{ width:"1px", height:"30px", background:"rgba(255,255,255,0.1)" }} />
        <div>
          <div style={{ fontSize:"9px", letterSpacing:"0.18em", color:"#a78bfa", fontWeight:700, textTransform:"uppercase", marginBottom:"2px" }}>Value Consulting</div>
          <div style={{ fontSize:"14px", fontWeight:800, color:"#fff", letterSpacing:"-0.3px" }}>Revenue Performance Uplift Projection (1 year)</div>
        </div>
      </div>
      <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
        {screen === "results" && (
          <button onClick={onPrepareLeaveBehind} style={{ background:"linear-gradient(135deg,#146EF5,#7c3aed)", border:"none", borderRadius:"8px", color:"#fff", cursor:"pointer", padding:"8px 16px", fontSize:"12px", fontWeight:700, display:"flex", alignItems:"center", gap:"5px", boxShadow:"0 2px 14px rgba(20,110,245,0.4)" }}>
            Prepare Leave-Behind
          </button>
        )}
        {screen === "leavebehind" && (
          <button onClick={onDownload} style={{ background:"linear-gradient(135deg,#146EF5,#7c3aed)", border:"none", borderRadius:"8px", color:"#fff", cursor:"pointer", padding:"8px 16px", fontSize:"12px", fontWeight:700, display:"flex", alignItems:"center", gap:"5px", boxShadow:"0 2px 14px rgba(20,110,245,0.4)" }}>
            Download PDF
          </button>
        )}
        <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:"4px" }}>
          <div style={{ display:"flex", gap:"4px", background:"rgba(255,255,255,0.06)", borderRadius:"9px", padding:"3px" }}>
            {["b2c","b2b"].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{ padding:"6px 15px", borderRadius:"6px", border:"none", cursor:"pointer", fontWeight:700, fontSize:"11px", letterSpacing:"0.06em", background:mode===m?"#7c3aed":"transparent", color:mode===m?"#fff":"#94a3b8" }}>
                {m.toUpperCase()}
              </button>
            ))}
          </div>
          <div style={{ fontSize:"8px", color:"#334155", textAlign:"right", maxWidth:"280px" }}>
            <span style={{ color:"#a78bfa", fontWeight:600 }}>For Financial Services:</span> B2B for lead-gen (asset managers, loan originators, banks). B2C for instant-approval or direct transactions.
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- STEPS ----

function Steps({ current }) {
  const steps = ["Company Info","Baseline & Benchmark Data","Outcomes","Prepare Leave-Behind"];
  const idx = {company:0,baseline:1,results:2,leavebehind:3}[current];
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"0", marginBottom:"28px" }}>
      {steps.map((label, i) => (
        <div key={i} style={{ display:"flex", alignItems:"center" }}>
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"5px" }}>
            <div style={{ width:"28px", height:"28px", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", background:i<idx?"#7c3aed":i===idx?"linear-gradient(135deg,#7c3aed,#146EF5)":"rgba(255,255,255,0.08)", border:"2px solid " + (i<=idx?"#7c3aed":"rgba(255,255,255,0.12)"), fontSize:"11px", fontWeight:700, color:i<=idx?"#fff":"#475569" }}>
              {i < idx ? "✓" : i+1}
            </div>
            <span style={{ fontSize:"10px", color:i===idx?"#c4b5fd":i<idx?"#7c3aed":"#475569", fontWeight:i===idx?700:500, whiteSpace:"nowrap" }}>{label}</span>
          </div>
          {i < steps.length-1 && (
            <div style={{ width:"60px", height:"2px", background:i<idx?"#7c3aed":"rgba(255,255,255,0.08)", margin:"0 4px", marginBottom:"18px" }} />
          )}
        </div>
      ))}
    </div>
  );
}

// ---- SCREEN 1: COMPANY ----

function CompanyScreen({ mode, companyName, setCompanyName, industryKey, setIndustryKey, onNext }) {
  const industries = INDUSTRIES[mode];
  const canContinue = companyName.trim() && industryKey;
  return (
    <div style={{ maxWidth:"480px", margin:"0 auto", padding:"32px 24px" }}>
      <Steps current="company" />
      <h2 style={{ margin:"0 0 6px", fontSize:"18px", fontWeight:700, color:"#fff" }}>Tell us about the company</h2>
      <p style={{ margin:"0 0 24px", color:"#64748b", fontSize:"13px", lineHeight:"1.6" }}>We'll align benchmarks to the right industry vertical so your projection is as accurate as possible.</p>
      <div style={{ marginBottom:"20px" }}>
        <label style={{ display:"block", fontSize:"11px", color:"#94a3b8", marginBottom:"5px", fontWeight:500 }}>Company Name</label>
        <input type="text" value={companyName} placeholder="e.g. Acme Corp, Shopify, Nike..." onChange={e => setCompanyName(e.target.value)}
          style={{ width:"100%", background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.14)", borderRadius:"8px", padding:"11px 14px", color:"#e2e8f0", fontSize:"14px", outline:"none", boxSizing:"border-box" }} />
      </div>
      <div style={{ marginBottom:"28px" }}>
        <label style={{ display:"block", fontSize:"11px", color:"#94a3b8", marginBottom:"8px", fontWeight:500 }}>Industry Vertical</label>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px" }}>
          {industries.map(ind => (
            <button key={ind.key} onClick={() => setIndustryKey(ind.key)} style={{ background:industryKey===ind.key?"rgba(124,58,237,0.25)":"rgba(255,255,255,0.04)", border:"1px solid " + (industryKey===ind.key?"#7c3aed":"rgba(255,255,255,0.09)"), borderRadius:"9px", padding:"10px 14px", cursor:"pointer", textAlign:"left" }}>
              <div style={{ fontSize:"12px", fontWeight:600, color:industryKey===ind.key?"#c4b5fd":"#e2e8f0" }}>{ind.label}</div>
              {ind.cr && (
                <div style={{ fontSize:"10px", color:"#475569", marginTop:"2px" }}>
                  CR {ind.cr}% &middot; {mode==="b2b"?"ACV":"AOV"} {"$"}{Number(ind.aov).toLocaleString()}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
      <button onClick={() => canContinue && onNext()} style={{ width:"100%", background:canContinue?"linear-gradient(135deg,#7c3aed,#4f46e5)":"rgba(255,255,255,0.07)", color:canContinue?"#fff":"#475569", border:"none", borderRadius:"12px", padding:"14px", fontSize:"15px", fontWeight:700, cursor:canContinue?"pointer":"not-allowed", boxShadow:canContinue?"0 4px 22px rgba(124,58,237,0.4)":"none" }}>
        {canContinue ? "Continue" : "Enter company name & select an industry"}
      </button>
    </div>
  );
}

// ---- SCREEN 2: BASELINE ----

function BaselineScreen({ mode, baseline, setBaseline, industryKey, companyName, setWebflowQuote, optimizeOnly, setOptimizeOnly, onCalculate }) {
  const [bmUsed, setBmUsed] = useState({});
  const bms = getActiveBM(mode, industryKey);
  const indInfo = getIndustryBenchmarks(mode, industryKey);
  const defs = BASELINE_DEFS(mode);
  const canCalc = baseline.sessions && baseline.aov;

  const handleChange = (key, val) => {
    setBaseline(prev => ({ ...prev, [key]:val }));
    setBmUsed(prev => ({ ...prev, [key]:null }));
  };
  const handleBM = (key) => {
    const bm = bms[key]; if (!bm) return;
    setBaseline(prev => ({ ...prev, [key]:bm.value }));
    setBmUsed(prev => ({ ...prev, [key]:bm.label }));
  };
  const handleCalculate = () => {
    fireWebhook(mode, companyName, industryKey, baseline, bmUsed);
    onCalculate();
  };

  return (
    <div style={{ maxWidth:"480px", margin:"0 auto", padding:"32px 24px" }}>
      <Steps current="baseline" />
      <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"18px" }}>
        <span style={{ fontWeight:700, color:"#fff", fontSize:"15px" }}>{companyName}</span>
        {indInfo && <span style={{ fontSize:"10px", color:"#10b981", fontWeight:700, background:"rgba(16,185,129,0.12)", borderRadius:"4px", padding:"3px 8px" }}>{indInfo.label}</span>}
        {optimizeOnly && <span style={{ fontSize:"10px", color:"#146EF5", fontWeight:700, background:"rgba(20,110,245,0.12)", borderRadius:"4px", padding:"3px 8px" }}>Optimize Only</span>}
      </div>
      <h2 style={{ margin:"0 0 6px", fontSize:"18px", fontWeight:700, color:"#fff" }}>Enter Baseline Metrics</h2>
      <p style={{ margin:"0 0 20px", color:"#64748b", fontSize:"13px", lineHeight:"1.6" }}>Current performance numbers. We'll model Conservative, Expected, and Ideal outcomes on the next screen.</p>
      <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:"16px", padding:"22px" }}>
        {defs.map(def => (
          <div key={def.key} style={{ marginBottom:"14px" }}>
            <div style={{ fontSize:"11px", color:"#94a3b8", marginBottom:"5px", fontWeight:500 }}>{def.label}</div>
            <div style={{ display:"flex", gap:"8px" }}>
              <input type="number" value={baseline[def.key]||""} placeholder={def.placeholder} onChange={e => handleChange(def.key, e.target.value)}
                style={{ flex:1, background:"rgba(255,255,255,0.07)", border:"1px solid " + (bmUsed[def.key]?"#7c3aed88":"rgba(255,255,255,0.12)"), borderRadius:"8px", padding:"10px 13px", color:"#e2e8f0", fontSize:"14px", outline:"none", boxSizing:"border-box" }} />
              {bms[def.key] && (
                <button onClick={() => handleBM(def.key)} style={{ background:"rgba(124,58,237,0.18)", border:"1px solid #7c3aed55", borderRadius:"8px", color:"#a78bfa", cursor:"pointer", fontSize:"10px", padding:"10px 11px", fontWeight:700, whiteSpace:"nowrap", flexShrink:0 }}>Benchmark</button>
              )}
            </div>
            {bmUsed[def.key] && <div style={{ fontSize:"10px", color:"#a78bfa", marginTop:"4px" }}>* {bmUsed[def.key]}</div>}
          </div>
        ))}
      </div>
            {/* Optimize Only toggle */}
      <div style={{ marginTop:"16px", display:"flex", alignItems:"center", justifyContent:"space-between", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:"10px", padding:"13px 16px" }}>
        <div>
          <div style={{ fontSize:"13px", fontWeight:600, color:"#e2e8f0" }}>Optimize Only</div>
          <div style={{ fontSize:"10px", color:"#475569", marginTop:"2px" }}>Selling Webflow Optimize without the full platform -- traffic improvement levers will be set to 0%</div>
        </div>
        <div onClick={() => setOptimizeOnly(prev => !prev)} style={{ width:"40px", height:"22px", borderRadius:"11px", background:optimizeOnly?"#146EF5":"rgba(255,255,255,0.12)", cursor:"pointer", position:"relative", flexShrink:0, marginLeft:"16px", transition:"background 0.2s" }}>
          <div style={{ position:"absolute", top:"3px", left:optimizeOnly?"21px":"3px", width:"16px", height:"16px", borderRadius:"50%", background:"#fff", transition:"left 0.2s" }} />
        </div>
      </div>

      <button onClick={() => canCalc && handleCalculate()} style={{ width:"100%", marginTop:"20px", background:canCalc?"linear-gradient(135deg,#7c3aed,#4f46e5)":"rgba(255,255,255,0.07)", color:canCalc?"#fff":"#475569", border:"none", borderRadius:"12px", padding:"14px", fontSize:"15px", fontWeight:700, cursor:canCalc?"pointer":"not-allowed", boxShadow:canCalc?"0 4px 22px rgba(124,58,237,0.4)":"none" }}>
        {canCalc ? "Calculate" : "Enter Sessions & AOV to continue"}
      </button>
    </div>
  );
}

// ---- CUSTOMER STORIES SECTION ----

function CustomerStories({ mode, industryKey, outcomes }) {
  const stories = pickStories(mode, industryKey, outcomes);
  if (!stories.length) return null;
  return (
    <div style={{ marginBottom:"18px" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"14px" }}>
        <div style={{ fontSize:"10px", color:"#a78bfa", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.12em" }}>Outcomes other customers have achieved</div>
        <div style={{ flex:1, height:"1px", background:"rgba(255,255,255,0.07)" }} />
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:"14px" }}>
        {stories.map((s,i) => (
          <div key={i} style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:"14px", padding:"20px 22px", display:"flex", flexDirection:"column", gap:"14px" }}>
            <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                {logoUrl(s.name)
                  ? <img src={logoUrl(s.name)} alt={s.name} width="24" height="24" style={{ borderRadius:"4px", objectFit:"contain" }}
                      onError={e => { e.target.style.display="none"; e.target.parentNode.innerHTML="<span style='font-size:13px;font-weight:700;color:#fff'>" + s.name + "</span>"; }} />
                  : <span style={{ fontSize:"13px", fontWeight:700, color:"#fff" }}>{s.name}</span>
                }
              </div>
              {s.industry && <div style={{ fontSize:"10px", color:"#64748b" }}>{s.industry}</div>}
            </div>
            <div style={{ background:"rgba(124,58,237,0.12)", border:"1px solid rgba(124,58,237,0.25)", borderRadius:"8px", padding:"10px 14px" }}>
              <div style={{ fontSize:"9px", color:"#a78bfa", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:"4px" }}>Result</div>
              <div style={{ fontSize:"16px", fontWeight:800, color:"#c4b5fd", lineHeight:"1.2" }}>{s.headline}</div>
            </div>
            {s.quote ? (
              <div style={{ fontSize:"12px", color:"#94a3b8", lineHeight:"1.65", fontStyle:"italic" }}>"{s.quote}"</div>
            ) : null}
            {s.url && (
              <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ fontSize:"10px", color:"#146EF5", fontWeight:600, textDecoration:"none", display:"flex", alignItems:"center", gap:"4px", marginTop:"2px" }}>
                Read story <span style={{ fontSize:"11px" }}>&#8599;</span>
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- SCREEN 3: RESULTS ----

function ResultsScreen({ mode, baseline, outcomes, setOutcomes, companyName, industryKey, optimizeOnly, onPrepareLeaveBehind }) {
  const leverDefs = LEVER_DEFS(mode);
  const bms       = getActiveBM(mode, industryKey);
  const rowDefs   = ROW_DEFS(mode);
  const indInfo   = getIndustryBenchmarks(mode, industryKey);

  const [draft, setDraft]   = useState(() => outcomes.map(o => ({ ...o })));

  const baseResult    = calc(baseline, mode);
  const draftResults  = draft.map(o => {
    const r = calc(o, mode);
    r.trueUplift = r.potentialRevenue - baseResult.potentialRevenue;
    return r;
  });
  baseResult.trueUplift = 0;

  const handleChange = (si, key, val) => {
    setDraft(prev => {
      const next = [...prev];
      next[si] = { ...next[si], [key]: val };
      setOutcomes(next); // keep Root state in sync so PDF always uses latest values
      return next;
    });
  };
  const handleBM = (si, key) => {
    const bm = bms[key]; if (!bm) return;
    handleChange(si, key, bm.value);
  };
  const chartData = [
    { name:"Baseline",     value:baseResult.potentialRevenue,    color:"#6b7280" },
    ...SCENARIO_LABELS.map((l,i) => ({ name:l, value:draftResults[i].potentialRevenue, color:SCENARIO_COLORS[i] })),
  ];

  const summaryText = () => {
    const ideal = draftResults[2];
    if (!baseResult.potentialRevenue || !ideal.potentialRevenue) return null;
    const uplift = ideal.potentialRevenue - baseResult.potentialRevenue;
    const mult = (ideal.potentialRevenue / baseResult.potentialRevenue).toFixed(2);
    const co = companyName ? "For " + companyName + ", the" : "The";
    return co + " model projects " + fmt$(baseResult.potentialRevenue) + " in annual potential revenue at baseline. The Ideal scenario lifts that to " + fmt$(ideal.potentialRevenue) + " -- an incremental " + fmt$(uplift) + ", or " + mult + "x current baseline. Even the Conservative scenario delivers measurable upside.";
  };

  return (
    <div style={{ padding:"24px 20px", maxWidth:"1200px", margin:"0 auto" }}>
      <Steps current="results" />
      <div style={{ display:"flex", gap:"10px", alignItems:"center", marginBottom:"14px" }}>
        {companyName && <span style={{ fontWeight:700, color:"#fff", fontSize:"15px" }}>{companyName}</span>}
        {indInfo && <span style={{ fontSize:"10px", color:"#10b981", fontWeight:700, background:"rgba(16,185,129,0.12)", borderRadius:"4px", padding:"3px 8px" }}>{indInfo.label}</span>}
        {optimizeOnly && <span style={{ fontSize:"10px", color:"#146EF5", fontWeight:700, background:"rgba(20,110,245,0.12)", borderRadius:"4px", padding:"3px 8px" }}>Optimize Only</span>}
      </div>

      {/* Hero cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(155px,1fr))", gap:"10px", marginBottom:"18px" }}>
        {[{label:"Baseline",result:baseResult,color:"#6b7280"},...SCENARIO_LABELS.map((l,i) => ({label:l,result:draftResults[i],color:SCENARIO_COLORS[i]}))].map(({label,result,color},i) => (
          <div key={i} style={{ background:"rgba(255,255,255,0.04)", border:"1px solid " + color + "33", borderRadius:"12px", padding:"15px 16px", position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", top:0, left:0, right:0, height:"3px", background:color }} />
            <div style={{ fontSize:"9px", color, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:"6px" }}>{label}</div>
            <div style={{ fontSize:"19px", fontWeight:800, color:"#fff", letterSpacing:"-0.5px" }}>{fmt$(result.potentialRevenue)}</div>
            <div style={{ fontSize:"10px", color:"#64748b", marginTop:"3px" }}>
              {i === 0 ? "Current Revenue Baseline" : baseResult.potentialRevenue ? fmtX(result.potentialRevenue,baseResult.potentialRevenue) + " vs baseline" : ""}
            </div>
          </div>
        ))}
      </div>


      {/* Chart */}
      <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"14px", padding:"20px 18px", marginBottom:"18px" }}>
        <div style={{ fontSize:"10px", color:"#a78bfa", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.12em", marginBottom:"14px" }}>Potential Revenue by Outcome</div>
        <ResponsiveContainer width="100%" height={170}>
          <BarChart data={chartData} barSize={38} margin={{ top:4, right:8, left:0, bottom:0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill:"#94a3b8", fontSize:11, fontWeight:600 }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={v => v>=1e6?"$"+(v/1e6).toFixed(1)+"M":v>=1e3?"$"+(v/1e3).toFixed(0)+"K":"$"+v} tick={{ fill:"#64748b", fontSize:10 }} axisLine={false} tickLine={false} width={58} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill:"rgba(255,255,255,0.03)" }} />
            <Bar dataKey="value" radius={[5,5,0,0]}>
              {chartData.map((entry,i) => <Cell key={i} fill={entry.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Scenario columns — Baseline + 3 outcome columns */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:"12px", marginBottom:"18px" }}>

        {/* Baseline column — read-only reference */}
        <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(107,114,128,0.35)", borderRadius:"13px", overflow:"hidden", opacity:0.9 }}>
          <div style={{ background:"rgba(107,114,128,0.15)", borderBottom:"1px solid rgba(107,114,128,0.3)", padding:"11px 15px" }}>
            <div style={{ fontSize:"11px", fontWeight:800, color:"#9ca3af", textTransform:"uppercase", letterSpacing:"0.1em" }}>Baseline</div>
            <div style={{ fontSize:"10px", color:"#4b5563", marginTop:"3px", fontStyle:"italic" }}>Current state</div>
          </div>
          <div style={{ padding:"13px 15px", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize:"9px", color:"#475569", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:"9px" }}>Inputs</div>
            {leverDefs.map(def => (
              <div key={def.key} style={{ marginBottom:"8px" }}>
                <div style={{ fontSize:"10px", color:"#64748b", marginBottom:"3px" }}>{def.label}</div>
                <div style={{ fontSize:"12px", color:"#94a3b8", padding:"6px 8px", background:"rgba(255,255,255,0.03)", borderRadius:"6px", border:"1px solid rgba(255,255,255,0.06)" }}>
                  {baseline[def.key] ? baseline[def.key] + (def.key === "aov" ? "" : "%") : "--"}
                </div>
              </div>
            ))}
          </div>
          <div style={{ padding:"13px 15px" }}>
            <div style={{ fontSize:"9px", color:"#475569", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:"9px" }}>Outcomes</div>
            {rowDefs.map(row => (
              <div key={row.key} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"5px", padding:row.hi?"5px 7px":"2px 0", background:row.hi?"rgba(107,114,128,0.12)":"transparent", borderRadius:row.hi?"5px":"0" }}>
                <span style={{ fontSize:"10px", color:row.hi?"#cbd5e1":"#94a3b8", fontWeight:row.hi?600:400 }}>{row.label}</span>
                <span style={{ fontSize:"11px", color:row.hi?"#9ca3af":"#64748b", fontWeight:row.hi?700:500 }}>{row.fmt(baseResult[row.key])}</span>
              </div>
            ))}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:"7px", padding:"6px 8px", background:"rgba(255,255,255,0.03)", borderRadius:"6px", border:"1px solid rgba(107,114,128,0.2)" }}>
              <span style={{ fontSize:"10px", color:"#e2e8f0", fontWeight:600 }}>Growth v. Base</span>
              <span style={{ fontSize:"13px", color:"#9ca3af", fontWeight:800 }}>1.00x</span>
            </div>
          </div>
        </div>

        {/* Conservative / Expected / Ideal columns */}
        {SCENARIO_LABELS.map((label,si) => {
          const r = draftResults[si];
          const color = SCENARIO_COLORS[si];
          const subtitle = label === "Conservative" ? "Starting from scratch, limited testing" : label === "Expected" ? "Functional team, running experiments" : "Full velocity, leveraging Webflow Optimize";
          return (
            <div key={si} style={{ background:"rgba(255,255,255,0.04)", border:"1px solid " + color + "33", borderRadius:"13px", overflow:"hidden" }}>
              <div style={{ background:color + "18", borderBottom:"1px solid " + color + "33", padding:"11px 15px" }}>
                <div style={{ fontSize:"11px", fontWeight:800, color, textTransform:"uppercase", letterSpacing:"0.1em" }}>{label}</div>
                <div style={{ fontSize:"10px", color:"#64748b", marginTop:"3px", fontStyle:"italic" }}>{subtitle}</div>
              </div>
              <div style={{ padding:"13px 15px", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ fontSize:"9px", color:"#475569", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:"9px" }}>Improvement Levers</div>
                {leverDefs.map(def => {
                  const baseVal  = parseFloat(baseline[def.key]) || 0;
                  const scenVal  = parseFloat(draft[si][def.key]) || 0;
                  const delta    = scenVal - baseVal;
                  const hasDelta = !isNaN(delta) && baseVal > 0 && delta !== 0;
                  return (
                    <div key={def.key} style={{ marginBottom:"10px" }}>
                      <div style={{ fontSize:"10px", color:"#94a3b8", marginBottom:"3px" }}>{def.label}</div>
                      <div style={{ display:"flex", gap:"5px" }}>
                        <input type="number" value={draft[si][def.key]||""} placeholder={def.placeholder} onChange={e => handleChange(si,def.key,e.target.value)}
                          style={{ flex:1, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:"6px", padding:"6px 8px", color:"#e2e8f0", fontSize:"12px", outline:"none", width:"100%", boxSizing:"border-box" }} />
                        {bms[def.key] && (
                          <button onClick={() => handleBM(si,def.key)} style={{ background:color + "22", border:"1px solid " + color + "44", borderRadius:"6px", color, cursor:"pointer", fontSize:"9px", padding:"0 8px", fontWeight:700, whiteSpace:"nowrap", flexShrink:0 }}>Benchmark</button>
                        )}
                      </div>
                      {hasDelta && (
                        <div style={{ marginTop:"4px", fontSize:"10px", color:delta > 0 ? color : "#ef4444", fontWeight:600 }}>
                          {delta > 0 ? "+" : ""}{delta.toFixed(2)}{def.key === "aov" ? "" : "pp"} vs baseline
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={{ padding:"13px 15px" }}>
                <div style={{ fontSize:"9px", color:"#475569", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:"9px" }}>Live Outcomes</div>
                {rowDefs.map(row => (
                  <div key={row.key} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"5px", padding:row.hi?"5px 7px":"2px 0", background:row.hi?color + "18":"transparent", borderRadius:row.hi?"5px":"0" }}>
                    <span style={{ fontSize:"10px", color:row.hi?"#cbd5e1":"#94a3b8", fontWeight:row.hi?600:400 }}>{row.label}</span>
                    <span style={{ fontSize:"11px", color:row.hi?color:"#e2e8f0", fontWeight:row.hi?700:500 }}>{row.fmt(r[row.key])}</span>
                  </div>
                ))}
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:"7px", padding:"6px 8px", background:"rgba(255,255,255,0.04)", borderRadius:"6px", border:"1px solid " + color + "33" }}>
                  <span style={{ fontSize:"10px", color:"#e2e8f0", fontWeight:600 }}>Growth v. Base</span>
                  <span style={{ fontSize:"13px", color, fontWeight:800 }}>{fmtX(r.potentialRevenue,baseResult.potentialRevenue)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Executive Summary */}
      {summaryText() && (
        <div style={{ background:"rgba(124,58,237,0.09)", border:"1px solid rgba(124,58,237,0.25)", borderRadius:"13px", padding:"18px 20px", marginBottom:"14px" }}>
          <div style={{ fontSize:"9px", letterSpacing:"0.15em", color:"#a78bfa", fontWeight:700, textTransform:"uppercase", marginBottom:"7px" }}>Executive Summary</div>
          <p style={{ margin:0, color:"#cbd5e1", lineHeight:"1.75", fontSize:"13px" }}>{summaryText()}</p>
        </div>
      )}

      {/* Customer Stories */}
      <CustomerStories mode={mode} industryKey={industryKey} outcomes={outcomes} />

      {/* Bottom Prepare Leave-Behind button */}
      <div style={{ textAlign:"center", marginBottom:"18px" }}>
        <button onClick={onPrepareLeaveBehind} style={{ background:"linear-gradient(135deg,#146EF5,#7c3aed)", border:"none", borderRadius:"10px", color:"#fff", cursor:"pointer", padding:"13px 36px", fontSize:"14px", fontWeight:700, boxShadow:"0 4px 20px rgba(20,110,245,0.4)" }}>
          Prepare Leave-Behind
        </button>
      </div>

      {/* Benchmark footer */}
      <div style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:"10px", padding:"12px 16px" }}>
        <div style={{ fontSize:"9px", color:"#475569", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:"6px" }}>Benchmark Sources</div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:"5px" }}>
          {Object.values(getActiveBM(mode,industryKey)).filter(Boolean).map((bm,i) => (
            <span key={i} style={{ fontSize:"9px", color:"#64748b", background:"rgba(255,255,255,0.04)", borderRadius:"4px", padding:"3px 7px" }}>* {bm.label}</span>
          ))}
          <a href="https://tei.forrester.com/go/webflow/webexperienceplatform/?lang=en-us" target="_blank" rel="noopener noreferrer" style={{ fontSize:"9px", color:"#a78bfa", background:"rgba(124,58,237,0.12)", borderRadius:"4px", padding:"3px 7px", textDecoration:"none", fontWeight:600 }}>
            * Expected CR (B2C) / Session-to-Lead Rate (B2B) (+4pp): Forrester TEI of Webflow, Sep 2024 -- 0.5% sales lift, 30% Webflow-attributed. B2B downstream metrics (Lead-to-Opp, Win Rate, ACV) held at baseline as outside Webflow influence.
          </a>
          <span style={{ fontSize:"9px", color:"#64748b", background:"rgba(255,255,255,0.04)", borderRadius:"4px", padding:"3px 7px" }}>
            * Expected traffic (+15%): Webflow customer outcomes -- Attentive 27%, Aspect 52%, Oyster 136%, SunWest 164%, Wave 21%
          </span>
          <span style={{ fontSize:"9px", color:"#64748b", background:"rgba(255,255,255,0.04)", borderRadius:"4px", padding:"3px 7px" }}>
            * Ideal CR/CTR (+8pp): directionally supported by Vanta (120% conversion lift), Samsara (57% conversion lift)
          </span>
        </div>
      </div>
    </div>
  );
}


// ---- SCREEN 4: PREPARE LEAVE-BEHIND ----

function LeaveBehindScreen({ mode, baseline, outcomes, companyName, industryKey, valueStatement, setValueStatement, onDownload }) {
  const indInfo = getIndustryBenchmarks(mode, industryKey);
  const baseResult = calc(baseline, mode);
  const draftResults = outcomes.map(o => {
    const r = calc(o, mode);
    r.trueUplift = r.potentialRevenue - baseResult.potentialRevenue;
    return r;
  });
  baseResult.trueUplift = 0;
  const expected = draftResults[1];

  const [showSummary, setShowSummary] = useState(false);

  const buildSummary = () => {
    const stories = pickStories(mode, industryKey, outcomes);
    const storyRefs = stories.map(s => s.name).join(" and ");
    const mult = baseResult.potentialRevenue ? (expected.potentialRevenue / baseResult.potentialRevenue).toFixed(2) : "--";
    const vsSentence = valueStatement ? valueStatement.split(/[.!?]/)[0].trim() + "." : "";
    return (vsSentence ? vsSentence + " " : "") +
      "Based on our analysis, " + (companyName||"your organization") + " has an opportunity to generate " + fmt$(expected.potentialRevenue) +
      " in annual potential revenue -- a " + mult + "x lift over current baseline. " +
      "This projection is grounded in a " + (mode==="b2b"?"15% improvement in session volume and a 4pp lift in session-to-lead rate":"15% improvement in traffic and a 4pp lift in conversion rate") +
      ", sourced from the Forrester Total Economic Impact of Webflow (September 2024) and outcomes from customers including " + storyRefs + ". " +
      "I've attached the full projection as a PDF for your review. Happy to walk through the assumptions together.";
  };

  const handleCopySummary = () => setShowSummary(prev => !prev);

  return (
    <div style={{ maxWidth:"780px", margin:"0 auto", padding:"32px 24px" }}>
      <Steps current="leavebehind" />

      <div style={{ display:"flex", gap:"10px", alignItems:"center", marginBottom:"20px" }}>
        {companyName && <span style={{ fontWeight:700, color:"#fff", fontSize:"15px" }}>{companyName}</span>}
        {indInfo && <span style={{ fontSize:"10px", color:"#10b981", fontWeight:700, background:"rgba(16,185,129,0.12)", borderRadius:"4px", padding:"3px 8px" }}>{indInfo.label}</span>}
      </div>

      <h2 style={{ margin:"0 0 6px", fontSize:"18px", fontWeight:700, color:"#fff" }}>Prepare Your Leave-Behind</h2>
      <p style={{ margin:"0 0 24px", color:"#64748b", fontSize:"13px", lineHeight:"1.6" }}>
        Add the strategic value statement for this investment, then download the PDF or copy the email summary to send to your champion.
      </p>

      {/* Value Statement */}
      <div style={{ marginBottom:"24px" }}>
        <div style={{ fontSize:"11px", color:"#94a3b8", marginBottom:"6px", fontWeight:600 }}>Value Statement</div>
        <div style={{ fontSize:"10px", color:"#475569", marginBottom:"8px" }}>Paste your prepared value statement. This will appear on the PDF above the revenue projections.</div>
        <textarea
          value={valueStatement}
          onChange={e => setValueStatement(e.target.value)}
          placeholder="Paste your value statement here..."
          rows={6}
          style={{ width:"100%", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:"10px", padding:"13px 16px", color:"#e2e8f0", fontSize:"13px", lineHeight:"1.7", outline:"none", resize:"vertical", boxSizing:"border-box", fontFamily:"inherit" }}
        />
      </div>

      {/* Action buttons */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px", marginBottom:"28px" }}>
        <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:"12px", padding:"18px 20px" }}>
          <div style={{ fontSize:"12px", fontWeight:700, color:"#fff", marginBottom:"4px" }}>Download PDF</div>
          <div style={{ fontSize:"11px", color:"#64748b", marginBottom:"14px" }}>The leave-behind artifact. Attach this to your follow-up email.</div>
          <button onClick={onDownload} style={{ width:"100%", background:"linear-gradient(135deg,#146EF5,#7c3aed)", border:"none", borderRadius:"8px", color:"#fff", cursor:"pointer", padding:"10px", fontSize:"13px", fontWeight:700, boxShadow:"0 2px 14px rgba(20,110,245,0.35)" }}>
            Download PDF
          </button>
        </div>
        <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:"12px", padding:"18px 20px" }}>
          <div style={{ fontSize:"12px", fontWeight:700, color:"#fff", marginBottom:"4px" }}>Copy Email Summary</div>
          <div style={{ fontSize:"11px", color:"#64748b", marginBottom:"14px" }}>Pre-written email body summarizing the analysis. Paste it, attach the PDF, and send.</div>
          <button onClick={handleCopySummary} style={{ width:"100%", background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.15)", borderRadius:"8px", color:"#e2e8f0", cursor:"pointer", padding:"10px", fontSize:"13px", fontWeight:700 }}>
            {showSummary ? "Hide Email Summary" : "Copy Email Summary"}
          </button>
        </div>
      </div>

      {/* Email summary panel */}
      {showSummary && (
        <div style={{ background:"rgba(20,110,245,0.08)", border:"1px solid rgba(20,110,245,0.3)", borderRadius:"12px", padding:"18px 20px", marginBottom:"24px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"10px" }}>
            <div style={{ fontSize:"11px", color:"#60a5fa", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.1em" }}>Email Summary</div>
            <span style={{ fontSize:"10px", color:"#475569" }}>Select all and copy (Cmd+A, Cmd+C)</span>
          </div>
          <textarea
            readOnly
            value={buildSummary()}
            rows={6}
            onFocus={e => e.target.select()}
            style={{ width:"100%", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:"8px", padding:"12px 14px", color:"#e2e8f0", fontSize:"12px", lineHeight:"1.7", outline:"none", resize:"none", boxSizing:"border-box", fontFamily:"inherit", cursor:"text" }}
          />
          <div style={{ fontSize:"10px", color:"#475569", marginTop:"6px" }}>Paste this into your email body, then attach the PDF.</div>
        </div>
      )}

      {/* Customer stories preview */}
      <CustomerStories mode={mode} industryKey={industryKey} outcomes={outcomes} />
    </div>
  );
}

// ---- ROOT ----

export default function BVACalculator({ defaultMode = "b2b" }: { defaultMode?: string }) {
  const [mode,         setMode]         = useState(defaultMode);
  const [screen,       setScreen]       = useState("company");
  const [companyName,  setCompanyName]  = useState("");
  const [industryKey,  setIndustryKey]  = useState("");
  const [baseline,     setBaseline]     = useState({ sessions:"", stl:"", ctr:"", cr:"", aov:"" });
  const [outcomes,     setOutcomes]     = useState(null);
  const [optimizeOnly,   setOptimizeOnly]   = useState(false);
  const [valueStatement, setValueStatement] = useState("");

  const indInfo = getIndustryBenchmarks(mode, industryKey);

  const handleModeSwitch = (m) => { setMode(m); setScreen("company"); setIndustryKey(""); setOutcomes(null); };
  const handleBack = () => { if (screen==="leavebehind") setScreen("results"); else if (screen==="results") setScreen("baseline"); else if (screen==="baseline") setScreen("company"); };
  const handleCalculate = () => { setOutcomes(defaultOutcomes(baseline, mode, optimizeOnly)); setScreen("results"); };
  const handleDownload  = () => downloadPDF(companyName, indInfo?.label, mode, baseline, outcomes, valueStatement);

  return (
    <div style={{ background:"linear-gradient(155deg,#0a0a1a 0%,#12102e 50%,#0d1a2e 100%)", fontFamily:"'DM Sans','Segoe UI',sans-serif", color:"#e2e8f0" }}>
      <Header mode={mode} setMode={handleModeSwitch} screen={screen} onBack={handleBack} onDownload={handleDownload} onPrepareLeaveBehind={() => setScreen("leavebehind")} />
      {screen === "company"
        ? <CompanyScreen mode={mode} companyName={companyName} setCompanyName={setCompanyName} industryKey={industryKey} setIndustryKey={setIndustryKey} onNext={() => setScreen("baseline")} />
        : screen === "baseline"
        ? <BaselineScreen mode={mode} baseline={baseline} setBaseline={setBaseline} industryKey={industryKey} companyName={companyName} optimizeOnly={optimizeOnly} setOptimizeOnly={setOptimizeOnly} onCalculate={handleCalculate} />
        : screen === "results"
        ? <ResultsScreen mode={mode} baseline={baseline} outcomes={outcomes} setOutcomes={setOutcomes} companyName={companyName} industryKey={industryKey} optimizeOnly={optimizeOnly} onPrepareLeaveBehind={() => setScreen("leavebehind")} />
        : <LeaveBehindScreen mode={mode} baseline={baseline} outcomes={outcomes} companyName={companyName} industryKey={industryKey} valueStatement={valueStatement} setValueStatement={setValueStatement} onDownload={handleDownload} />
      }
    </div>
  );
}
