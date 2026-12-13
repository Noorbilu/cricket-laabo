/**
- CricketLang Sample Programs for the IDE Explorer
 */

export interface SampleProgram {
  id: string;
  filename: string;
  title: string;
  badge: string;
  description: string;
  code: string;
}

export const SYLHETI_SAMPLES: SampleProgram[] = [
  {
    id: 'full_demo',
    filename: 'full_demo.cric',
    title: 'সব ফিচার এক প্রোগ্রামে',
    badge: 'All Features',
    description: 'ভ্যারিয়েবল, ফাংশন, রিকার্সন, লুপ, লিস্ট ও সব StdLib একসাথে',
    code: `matchShuru

// ===== 1. Variables, Bengali digits, compound assign =====
player teamName = "Bangladesh";
player target = 150;
player bengaliRuns = ৫০;
player runs = 0;

runs += 30;
runs -= 5;
runs += bengaliRuns;

scoreboard "=== CricketLang Full Feature Demo ===";
commentary teamName;
scoreboard runs;

// ===== 2. Boolean and Null =====
player isHome = six;
player isRaining = wicket;
player extraInfo = noball;
scoreboard isHome;
scoreboard isRaining;
scoreboard extraInfo;

// ===== 3. Arithmetic and Modulo =====
player calc = (runs * 2) + 10 % 3;
scoreboard "Calc result:";
scoreboard calc;

// ===== 4. Functions, Return, Recursion =====
strategy totalRuns(overs, rpo) {
  deliver overs * rpo;
}

strategy factorial(n) {
  review (n <= 1) {
    deliver 1;
  }
  deliver n * factorial(n - 1);
}

strategy isEven(n) {
  review (n % 2 == 0) {
    deliver six;
  }
  deliver wicket;
}

scoreboard "T20 projected score:";
scoreboard totalRuns(20, 8);
scoreboard "Factorial of 5:";
scoreboard factorial(5);
scoreboard "Is runs even?";
scoreboard isEven(runs);

// ===== 5. Conditions: and / or / not =====
review (runs >= 50 and not isRaining) {
  scoreboard "Match is on, good score!";
} otherwise {
  scoreboard "Match in trouble.";
}

review (isRaining or runs > target) {
  scoreboard "Rain or target crossed!";
} otherwise {
  review (runs > 50) {
    scoreboard "Still chasing, nested otherwise works.";
  } otherwise {
    scoreboard "Far from target.";
  }
}

// ===== 6. List, Index, append, size, joinWith =====
player squad = ["Tamim", "Shakib", "Mushfiq"];
append(squad, "Mustafiz");

scoreboard "Squad size:";
scoreboard size(squad);
scoreboard "First player:";
scoreboard squad[0];

player i = 0;
scoreboard "Squad list:";
over (i < size(squad)) {
  scoreboard squad[i];
  i += 1;
}
scoreboard joinWith(squad, " | ");

// ===== 7. Loop with dot (continue) and out (break) =====
player ball = 0;
player ballRuns = 0;
over (ball < 10) {
  ball += 1;
  review (ball == 3) {
    dot;
  }
  review (ball == 8) {
    out;
  }
  ballRuns += ball;
}
scoreboard "Runs from balls (3 skipped, stopped at 8):";
scoreboard ballRuns;

// ===== 8. StdLib: upper, lower, toNumber, sqrt =====
scoreboard upper("dhaka");
scoreboard lower("BANGLADESH");
scoreboard toNumber("42") + 8;
scoreboard sqrt(144);

scoreboard "Match complete!";
matchShesh`,
  },
  {
    id: 'batting_innings',
    filename: 'batting_innings.cric',
    title: 'বাংলাদেশ ব্যাটিং ইনিংস',
    badge: 'Full Demo',
    description: 'ফাংশন, অ্যারে, লুপ, লজিক্যাল ও মডুলো অপারেটর দিয়ে স্কোর হিসাব',
    code: `matchShuru

// Bangladesh batting lineup
player batters = ["Tamim", "Shakib", "Mushfiq"];
player totalBatters = 3;

player target = 150;
player runsPerOver = 10;
player oversPlayed = 15;

// Function to project the score
strategy projectedScore(rpo, overs) {
  deliver rpo * overs;
}

player projected = projectedScore(runsPerOver, oversPlayed);
player extras = 12;
player finalScore = projected + extras;

scoreboard "=== Bangladesh Batting Innings ===";
scoreboard "Batting lineup:";

player i = 0;
over (i < totalBatters) {
  scoreboard batters[i];
  i += 1;
}

scoreboard "Projected score:";
scoreboard projected;
scoreboard "Final score with extras:";
scoreboard finalScore;

// Target check + Logic + Modulo
review (finalScore >= target and finalScore % 2 == 0) {
  scoreboard "Target chased! What a win!";
  scoreboard "The whole stadium is celebrating!";
} otherwise {
  scoreboard "Need a few more runs.";
}

player superOver = six;
review (superOver or target > 200) {
  scoreboard "Super over time!";
}

scoreboard "Match complete!";
matchShesh`,
  },
  {
    id: 'hello_cricket',
    filename: 'hello_cricket.cric',
    title: 'হ্যালো ক্রিকেট',
    badge: 'Basics',
    description: 'ক্রিকেট স্টাইলে প্রথম প্রোগ্রাম ও প্রিন্ট স্টেটমেন্ট',
    code: `matchShuru
  scoreboard "Welcome to CricketLang!";
  commentary "ব্যাট হাতে কোডিং, এবার ছক্কা হাঁকানোর পালা!";
matchShesh`,
  },
  {
    id: 'ticket_bill',
    filename: 'ticket_bill.cric',
    title: 'ম্যাচ টিকিটের হিসাব',
    badge: 'Math',
    description: 'ভ্যারিয়েবল, গাণিতিক অপারেটর ও কম্পাউন্ড অ্যাসাইনমেন্ট',
    code: `matchShuru
  player tickets = 4;
  player ticketPrice = 800;
  player snacks = 250;

  player totalCost = (tickets * ticketPrice) + snacks;
  totalCost += 100; // parking fee

  scoreboard "ম্যাচ দেখার মোট খরচ (টাকা):";
  scoreboard totalCost;
matchShesh`,
  },
  {
    id: 'drs_review',
    filename: 'drs_review.cric',
    title: 'DRS রিভিউ',
    badge: 'Condition',
    description: 'review-otherwise কন্ডিশনাল ব্রাঞ্চিং এবং লজিক্যাল অপারেটর',
    code: `matchShuru
  player ballHitsStumps = six;
  player impactInLine = six;
  player batterEdged = wicket;

  review (ballHitsStumps and impactInLine and not batterEdged) {
    scoreboard "OUT! আম্পায়ার আঙুল তুলে দিলেন!";
    scoreboard "ব্যাটসম্যান প্যাভিলিয়নে ফিরছেন।";
  } otherwise {
    scoreboard "NOT OUT! ব্যাটসম্যান বেঁচে গেলেন!";
  }
matchShesh`,
  },
  {
    id: 'one_over',
    filename: 'one_over.cric',
    title: 'এক ওভারের খেলা',
    badge: 'Loop',
    description: 'over লুপ, out (break) এবং dot (continue)',
    code: `matchShuru
  player ball = 1;

  scoreboard "ওভার শুরু:";
  over (ball <= 6) {
    review (ball == 4) {
      scoreboard "৪ নাম্বার বল: চার! বাউন্ডারি!";
      ball += 1;
      dot;
    }
    review (ball == 6) {
      scoreboard "শেষ বলে উইকেট!";
      out;
    }
    scoreboard ball;
    ball += 1;
  }
  scoreboard "ওভার শেষ!";
matchShesh`,
  },
  {
    id: 'stdlib_demo',
    filename: 'cricket_stdlib.cric',
    title: 'বিল্ট-ইন StdLib ফিচার',
    badge: 'StdLib',
    description: 'size(), append(), joinWith(), upper() বিল্ট-ইন ফাংশন ডেমো',
    code: `matchShuru
  player squad = ["Tamim", "Shakib", "Mushfiq"];
  append(squad, "Mustafiz");

  scoreboard "Total players:";
  scoreboard size(squad);

  scoreboard "Full squad:";
  scoreboard joinWith(squad, " | ");

  player city = "dhaka";
  scoreboard upper(city);
matchShesh`,
  },
  {
    id: 'batting_order',
    filename: 'batting_order.cric',
    title: 'ফাংশন ও রিকার্সন',
    badge: 'Function',
    description: 'strategy ফাংশন, প্যারামিটার এবং deliver রিটার্ন স্টেটমেন্ট',
    code: `matchShuru
  strategy battingOrders(n) {
    review (n <= 1) {
      deliver 1;
    }
    deliver n * battingOrders(n - 1);
  }

  scoreboard "৫ জন ব্যাটসম্যানের সম্ভাব্য ব্যাটিং অর্ডার:";
  scoreboard battingOrders(5);
matchShesh`,
  },
];

export { SYLHETI_SAMPLES as CRICKET_SAMPLES };