// config/upstash.js
import dotenv from "dotenv";
dotenv.config(); // make sure env vars are loaded here

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Optional: quick debug
// console.log("UPSTASH URL:", process.env.UPSTASH_REDIS_REST_URL);
// console.log("UPSTASH TOKEN:", process.env.UPSTASH_REDIS_REST_TOKEN ? "Present" : "Missing");

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

const ratelimit = new Ratelimit({
  redis,
  // example: 5 requests per 10 seconds for same key
  limiter: Ratelimit.slidingWindow(5, "10 s"),
});

export default ratelimit;
