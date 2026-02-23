// Run this in browser console to diagnose referral system issues
// Copy the whole function and paste it in developer console on your page

const diagnoseReferralSystem = async () => {
  console.log("\n🔍 === REFERRAL SYSTEM DIAGNOSTIC ===\n");

  const token = localStorage.getItem("token");
  if (!token) {
    console.log("❌ No token found in localStorage");
    return;
  }

  console.log("✅ Token found in localStorage");

  // Check current user's referral info
  try {
    const userRes = await fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const user = await userRes.json();
    console.log("\n👤 Current User:");
    console.log(`  - Email: ${user.email}`);
    console.log(`  - Referral Code: ${user.referralCode}`);
    console.log(`  - Referred By: ${user.referredBy || "None"}`);
    console.log(`  - Balance: $${user.balance}`);
  } catch (e) {
    console.log("⚠️  Could not fetch current user info");
  }

  // Check user's referrals
  try {
    const refRes = await fetch("/api/referrals", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const refData = await refRes.json();
    console.log("\n🔗 Your Referrals:");
    console.log(`  - Total: ${refData.totalReferrals}`);
    console.log(`  - Active: ${refData.activeReferrals}`);
    console.log(`  - Total Earnings: $${refData.totalEarnings || 0}`);
    if (refData.referrals?.length > 0) {
      console.log("  - Referred Users:");
      refData.referrals.forEach((r, i) => {
        console.log(`    ${i + 1}. ${r.referredUserName} (${r.referredUserEmail})`);
        console.log(`       Deposit Bonus: $${r.depositBonusAmount || 0}`);
        console.log(`       Profit Share: $${r.profitShareEarnings || 0}`);
      });
    }
  } catch (e) {
    console.log("⚠️  Could not fetch referrals");
  }

  // Check if current user has approved deposits
  try {
    const depositsRes = await fetch("/api/deposits", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const deposits = await depositsRes.json();
    if (deposits.deposits?.length > 0) {
      console.log("\n💰 Your Deposits:");
      deposits.deposits.forEach((d, i) => {
        console.log(
          `  ${i + 1}. $${d.amount} (${d.cryptoType}) - Status: ${d.status}`
        );
      });
    }
  } catch (e) {
    console.log("⚠️  Could not fetch deposits");
  }

  console.log(
    "\n📋 NEXT STEPS:\n" +
    "1. If 'Referred By' is empty, the ?ref= param wasn't captured during signup\n" +
    "2. If 'Active' referrals = 0 even after deposit approval, check admin logs\n" +
    "3. Go to /admin/referrals to see all referral relationships and debug\n"
  );
};

// Run the diagnostic
diagnoseReferralSystem();
