# Vercel MongoDB Connection Setup Guide

## Problem
আপনার Vercel app এ লগইন করার সময় এই এরর আসছে:
```
Operation `users.findOne()` buffering timed out after 10000ms
```

## সমাধান

### Step 1: Vercel এ Environment Variables সেট করুন

1. **Vercel ড্যাশবোর্ডে যান:** https://vercel.com/sportsync1/sportsync-mu/settings/environments

2. **Production Environment এ এই ভেরিয়েবলগুলি যোগ করুন:**

```
MONGODB_URI=mongodb+srv://USERNAME:URL_ENCODED_PASSWORD@CLUSTER.mongodb.net/sportsync-mus?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your-super-secret-random-string-min-32-chars
JWT_EXPIRES_IN=7d
CLIENT_URL=https://sportsync-mu.vercel.app
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
ADMIN_EMAIL=admin@example.com
```

**কীভাবে MONGODB_URI পাবেন:**

- MongoDB Atlas এ লগইন করুন
- আপনার Cluster এ যান
- "Connect" বাটন ক্লিক করুন
- "Drivers" সিলেক্ট করুন
- Connection String কপি করুন
- `<username>` এবং `<password>` রিপ্লেস করুন
- Password-এ `@`, `#`, `/`, `:` বা অন্য reserved character থাকলে URL-encode করুন
- URI-তে `/sportsync-mus` database path রাখুন; path বাদ দিলে MongoDB অন্য database ব্যবহার করতে পারে

### Step 2: MongoDB Atlas IP Whitelist আপডেট করুন

1. **MongoDB Atlas এ যান:** https://cloud.mongodb.com
2. **বাম মেনু থেকে "Network Access" সিলেক্ট করুন**
3. **"Add IP Address" বাটন ক্লিক করুন**
4. এই অপশনগুলি চয়েস করুন:
   - **Allow access from anywhere:** `0.0.0.0/0` (সব জায়গা থেকে)
   - অথবা **Add current IP address** (শুধু আপনার আইপি)

⚠️ **নোট:** Vercel এর ডায়নামিক আইপি থাকায় `0.0.0.0/0` ব্যবহার করা সেরা।

### Step 3: Vercel এ Redeploy করুন

```bash
# স্থানীয়ভাবে পরীক্ষা করুন
npm start

# Vercel এ আপডেট পুশ করুন
git add .
git commit -m "Fix MongoDB connection timeout"
git push origin main
```

Vercel স্বয়ংক্রিয়ভাবে নতুন ডিপ্লয়মেন্ট শুরু করবে।

### Step 4: টেস্ট করুন

- Vercel URL-এ অ্যাপটি খুলুন
- Admin এর সাথে লগইন করার চেষ্টা করুন
- যদি এখনও সমস্যা থাকে, Vercel logs দেখুন:
  - Vercel Dashboard → Deployments → Select Latest → Logs

## ট্রাবলশুটিং

### যদি এখনও timeout আসে:
1. MongoDB Connection String-এ `/sportsync-mus` আছে কিনা চেক করুন
2. MongoDB Atlas IP Whitelist এ `0.0.0.0/0` আছে কিনা দেখুন
3. Vercel logs চেক করুন কোনো specific এরর আছে কিনা

### যদি 503 error আসে:
এটি মানে database temporary ডাউন থাকতে পারে। কিছু সময় অপেক্ষা করে আবার চেষ্টা করুন।

## সফল হওয়ার চিহ্ন
- লগইন সফল হয়
- Admin dashboard লোড হয়
- User list দেখা যায়
