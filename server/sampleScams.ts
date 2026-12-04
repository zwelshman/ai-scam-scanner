import type { ScamAlert } from '../src/types.ts';

export const SAMPLE_SCAMS: ScamAlert[] = [
  {
    id: 'sample-ai-voice-family-emergency',
    title: 'AI Voice-Cloned "Family Emergency" Calls',
    date: '2026-12-02',
    channel: 'AI / Deepfake',
    shortSummary:
      'Scammers copy a few seconds of a relative’s voice from social media videos or voicemails, then call pretending to be your child or grandchild in urgent trouble needing money straight away.',
    redFlags: [
      'Caller sounds panicked and begs you not to tell anyone else',
      'Asks for an immediate bank transfer, cash handover, or gift cards',
      'Calling from an unknown number claiming their phone was lost or broken',
    ],
    sourceName: 'Action Fraud',
    sourceUrl: 'https://www.actionfraud.police.uk/',
  },
  {
    id: 'sample-evri-missed-delivery-sms',
    title: 'Fake Evri & Royal Mail Missed Delivery Texts',
    date: '2026-11-29',
    channel: 'Text/SMS',
    shortSummary:
      'A text claims a parcel could not be delivered because of an incomplete address or small £1.45 redelivery fee, sending you to a lookalike website that steals your bank card details.',
    redFlags: [
      'Link uses a strange web address rather than evri.com or royalmail.com',
      'Asks for a tiny fee plus your full card details and date of birth',
      'Sent from a standard mobile number (07...) instead of an official sender',
    ],
    sourceName: 'Which? Scam Alerts',
    sourceUrl: 'https://www.which.co.uk/consumer-rights/scams',
  },
  {
    id: 'sample-whatsapp-hi-mum',
    title: '"Hi Mum / Hi Dad" WhatsApp New Number Scam',
    date: '2026-11-25',
    channel: 'WhatsApp',
    shortSummary:
      'A message from an unknown number claims to be your son or daughter using a temporary phone after dropping theirs, before asking you to pay an urgent bill on their behalf.',
    redFlags: [
      'Refuses to take a quick voice call or video call to confirm who they are',
      'Asks you to send money to a bank account in someone else’s name',
      'Uses generic greetings like "Hi Mum" without using your real name',
    ],
    sourceName: 'NCSC',
    sourceUrl: 'https://www.ncsc.gov.uk/guidance/phishing',
  },
  {
    id: 'sample-bank-safe-account-call',
    title: 'Fake Bank Fraud Team "Safe Account" Calls',
    date: '2026-11-21',
    channel: 'Phone Call',
    shortSummary:
      'Callers spoof your bank’s real phone number and claim someone is trying to steal from your account, pressuring you to move your savings into a new "safe account" they control.',
    redFlags: [
      'Tells you to move money to a "safe" or "holding" account (real banks never do this)',
      'Asks you to read out a one-time passcode sent to your phone',
      'Pressures you to stay on the line and not speak to family or branch staff',
    ],
    sourceName: 'Stop! Think Fraud',
    sourceUrl: 'https://stopthinkfraud.campaign.gov.uk/',
  },
  {
    id: 'sample-hmrc-tax-rebate-email',
    title: 'Fake HMRC Tax Refund Emails',
    date: '2026-11-18',
    channel: 'Email',
    shortSummary:
      'Polished emails copying the GOV.UK logo claim you are owed a tax refund and urge you to click a button within 48 hours to enter your bank details and National Insurance number.',
    redFlags: [
      'HMRC never emails or texts you to offer a tax rebate or ask for bank details',
      'Sender address is not a genuine @hmrc.gov.uk domain',
      'Creates artificial urgency with a short countdown deadline',
    ],
    sourceName: 'GOV.UK HMRC',
    sourceUrl: 'https://www.gov.uk/government/publications/phishing-and-bogus-emails-hm-revenue-and-customs-examples',
  },
  {
    id: 'sample-deepfake-celebrity-investment',
    title: 'Deepfake Celebrity & Finance Expert Investment Ads',
    date: '2026-11-14',
    channel: 'Social Media',
    shortSummary:
      'AI-generated videos on Facebook, Instagram, and YouTube impersonate well-known UK money experts or TV presenters promoting "guaranteed" crypto or trading schemes.',
    redFlags: [
      'Promises quick, guaranteed, or unusually high investment returns',
      'Links to a fake BBC News or newspaper article page',
      'Firm is not listed on the FCA Register (register.fca.org.uk)',
    ],
    sourceName: 'FCA ScamSmart',
    sourceUrl: 'https://www.fca.org.uk/scamsmart',
  },
  {
    id: 'sample-fake-parking-qr-website',
    title: 'Fake Car Park Payment Websites & QR Stickers',
    date: '2026-11-10',
    channel: 'Website',
    shortSummary:
      'Scammers stick fake QR codes over genuine car park payment signs or run lookalike search ads, sending drivers to a fake payment page that signs them up to hidden monthly subscriptions.',
    redFlags: [
      'QR code looks like a sticker pasted over the original sign',
      'Website asks for a card number just to "verify" your account before paying',
      'Web address does not match the official parking app (e.g. RingGo or PayByPhone)',
    ],
    sourceName: 'Which? Scam Alerts',
    sourceUrl: 'https://www.which.co.uk/consumer-rights/scams',
  },
];
