export const DEMO_GROUP = {
  name: "Nairobi Builders Chama",
  inviteCode: "NBC-2027",
  frequency: "Monthly",
  contributionAmount: 5000, // KES
  currentCycle: "January 2027",
  nextRecipient: "Brian Otieno",
  nextPayoutDate: "Jan 31, 2027",
};

export const INITIAL_MEMBERS = [
  { id: 1, name: "Precious Maina", role: "Admin", status: "Paid", totalContributed: 25000 },
  { id: 2, name: "Brian Otieno", role: "Member", status: "Paid", totalContributed: 25000 },
  { id: 3, name: "Amina Hassan", role: "Member", status: "Pending", totalContributed: 20000 },
  { id: 4, name: "David Kamau", role: "Member", status: "Paid", totalContributed: 25000 },
  { id: 5, name: "Faith Wanjiku", role: "Member", status: "Pending", totalContributed: 20000 },
];

export const INITIAL_TRANSACTIONS = [
  {
    id: "TXN-1004",
    date: "2027-01-01 09:15",
    member: "Precious Maina",
    type: "CONTRIBUTION",
    amount: 5000,
    reference: "TAA19K82LP",
    note: "Jan cycle M-Pesa",
  },
  {
    id: "TXN-1003",
    date: "2027-01-01 08:42",
    member: "Brian Otieno",
    type: "CONTRIBUTION",
    amount: 5000,
    reference: "TAA18M44XQ",
    note: "Jan cycle M-Pesa",
  },
  {
    id: "TXN-1002",
    date: "2026-12-28 16:10",
    member: "Amina Hassan",
    type: "REVERSAL",
    amount: -5000,
    reference: "REV-TXN-1001",
    note: "Reversal of duplicate entry TXN-1001",
  },
  {
    id: "TXN-1001",
    date: "2026-12-28 15:55",
    member: "Amina Hassan",
    type: "CONTRIBUTION",
    amount: 5000,
    reference: "SLK92P10ZZ",
    note: "Duplicate bank transfer logged",
  },
  {
    id: "TXN-1000",
    date: "2026-12-25 11:00",
    member: "Faith Wanjiku",
    type: "PAYOUT",
    amount: -25000,
    reference: "PAY-DEC-2026",
    note: "December cycle payout",
  },
];