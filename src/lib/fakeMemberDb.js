import { getMembershipBenefits } from '@/lib/fakePaymentFlows';
import { normalizeAccountInfo } from '@/lib/memberProfile';

const USERS_KEY = 'aac_fake_users_v1';
const SESSION_KEY = 'aac_fake_session_v1';

const defaultPodcasts = [
  {
    title: 'Finding Providence in the Alaska Range',
    published_at: '2025-07-11',
    description: 'Anna Pfaff, Andres Marin, and Tad McCrea discuss their direct new route on Mt. Providence.',
    embed_url: 'https://open.spotify.com/embed/episode/7MDmLdRoAdCSImpcheAPce?utm_source=generator&theme=0',
    source_url: 'https://open.spotify.com/episode/7MDmLdRoAdCSImpcheAPce',
  },
  {
    title: 'Big Walls on Baffin Island',
    published_at: '2025-03-29',
    description: 'A wilderness aid-climbing deep dive with Brandon Adams, Miles Fullman, and Sam Stuckey.',
    embed_url: 'https://open.spotify.com/embed/episode/01jTfbDZSQRczDfBghCVwd?utm_source=generator&theme=0',
    source_url: 'https://open.spotify.com/episode/01jTfbDZSQRczDfBghCVwd',
  },
  {
    title: 'The Coveted Southeast Pillar of Ultar Sar Is Finally Climbed',
    published_at: '2025-10-31',
    description: 'Ethan Berman, Sebastian Pelletti, and Maarten van Haeren unpack a long-awaited success on Ultar Sar.',
    embed_url: 'https://open.spotify.com/embed/episode/6q0qj9L5o2Xt7ISW1CYnwC?utm_source=generator&theme=0',
    source_url: 'https://open.spotify.com/episode/6q0qj9L5o2Xt7ISW1CYnwC',
  },
];

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_error) {
    return fallback;
  }
};

const writeJson = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

const makeId = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;

const SEEDED_USERS = [
  {
    email: 'mleeharris@gmail.com',
    password: 'wutangCLAN!!00',
    firstName: 'M. Lee',
    lastName: 'Harris',
    profile: {
      account_info: normalizeAccountInfo({
        first_name: 'M. Lee',
        last_name: 'Harris',
        email: 'mleeharris@gmail.com',
        photo_url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80',
        phone: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        country: 'US',
        size: 'M',
        publication_pref: 'Digital',
        auto_renew: true,
        payment_method: 'Visa ending in 4242',
      }),
      profile_info: {
        member_id: 'AAC-240001',
        tier: 'Partner',
        renewal_date: '2027-03-31',
        status: 'Active',
      },
      benefits_info: getMembershipBenefits('Partner'),
      membership_actions: {
        account_url: '',
        billing_url: '',
        cancel_url: '',
        current_level_id: null,
        current_level_checkout_url: '',
        levels: {},
      },
    },
  },
];

const buildUserPayload = (record) => ({
  session: {
    user: {
      id: record.id,
      email: record.email,
    },
  },
  user: {
    id: record.id,
    email: record.email,
  },
  profile: record.profile,
});

const ensureSeedUsers = (users) => {
  const nextUsers = [...users];

  SEEDED_USERS.forEach((seed) => {
    const normalizedEmail = normalizeEmail(seed.email);
    const existingIndex = nextUsers.findIndex((entry) => entry.email === normalizedEmail);

    if (existingIndex >= 0) {
      const existing = nextUsers[existingIndex];
      nextUsers[existingIndex] = {
        ...existing,
        email: normalizedEmail,
        password: seed.password,
        profile: existing.profile || seed.profile,
      };
      return;
    }

    nextUsers.push({
      id: makeId('member'),
      email: normalizedEmail,
      password: seed.password,
      profile: seed.profile || getDefaultProfile({
        email: normalizedEmail,
        firstName: seed.firstName,
        lastName: seed.lastName,
      }),
      createdAt: new Date().toISOString(),
    });
  });

  return nextUsers;
};

const getUsers = () => {
  const users = readJson(USERS_KEY, []);
  const seededUsers = ensureSeedUsers(users);

  if (JSON.stringify(seededUsers) !== JSON.stringify(users)) {
    saveUsers(seededUsers);
  }

  return seededUsers;
};

const saveUsers = (users) => writeJson(USERS_KEY, users);

const getSession = () => readJson(SESSION_KEY, null);

const saveSession = (session) => writeJson(SESSION_KEY, session);

const clearSession = () => localStorage.removeItem(SESSION_KEY);

const getDefaultProfile = ({ email, firstName, lastName }) => ({
  account_info: normalizeAccountInfo({
    first_name: firstName || '',
    last_name: lastName || '',
    email,
    photo_url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80',
    phone: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'US',
    size: 'M',
    publication_pref: 'Digital',
    auto_renew: false,
    payment_method: '',
  }),
  profile_info: {
    member_id: `AAC-${Math.floor(100000 + Math.random() * 900000)}`,
    tier: '',
    renewal_date: '',
    status: 'Inactive',
  },
  benefits_info: getMembershipBenefits('Supporter'),
  membership_actions: {
    account_url: '',
    billing_url: '',
    cancel_url: '',
    current_level_id: null,
    current_level_checkout_url: '',
    levels: {},
  },
});

const mergeProfile = (currentProfile, updates) => {
  const merged = {
    ...currentProfile,
    ...updates,
    account_info: normalizeAccountInfo({
      ...(currentProfile?.account_info || {}),
      ...(updates?.account_info || {}),
    }),
    profile_info: {
      ...(currentProfile?.profile_info || {}),
      ...(updates?.profile_info || {}),
    },
    benefits_info: {
      ...(currentProfile?.benefits_info || {}),
      ...(updates?.benefits_info || {}),
    },
    membership_actions: {
      ...(currentProfile?.membership_actions || {}),
      ...(updates?.membership_actions || {}),
      levels: {
        ...(currentProfile?.membership_actions?.levels || {}),
        ...(updates?.membership_actions?.levels || {}),
      },
    },
  };

  if (!merged.account_info.email && currentProfile?.account_info?.email) {
    merged.account_info.email = currentProfile.account_info.email;
  }

  return merged;
};

const requireUserByEmail = (email) => {
  const users = getUsers();
  const user = users.find((entry) => entry.email === normalizeEmail(email));
  if (!user) {
    throw new Error('No account found for that email.');
  }
  return { user, users };
};

const requireCurrentUser = () => {
  const session = getSession();
  if (!session?.userId) {
    const error = new Error('Not authenticated');
    error.status = 401;
    throw error;
  }

  const users = getUsers();
  const user = users.find((entry) => entry.id === session.userId);
  if (!user) {
    clearSession();
    const error = new Error('Not authenticated');
    error.status = 401;
    throw error;
  }

  return { user, users };
};

export const fakeAuthDb = {
  async getCurrentMember() {
    const { user } = requireCurrentUser();
    return buildUserPayload(user);
  },

  async loginMember(email, password) {
    const { user } = requireUserByEmail(email);

    if (user.password !== password) {
      throw new Error('Invalid email or password.');
    }

    saveSession({ userId: user.id });
    return buildUserPayload(user);
  },

  async registerMember(email, password, options = {}) {
    const normalizedEmail = normalizeEmail(email);
    const users = getUsers();

    if (!normalizedEmail || !password) {
      throw new Error('Email and password are required.');
    }

    if (users.some((entry) => entry.email === normalizedEmail)) {
      throw new Error('An account with that email already exists.');
    }

    const firstName = options?.data?.first_name || '';
    const lastName = options?.data?.last_name || '';

    const record = {
      id: makeId('member'),
      email: normalizedEmail,
      password,
      profile: getDefaultProfile({
        email: normalizedEmail,
        firstName,
        lastName,
      }),
      createdAt: new Date().toISOString(),
    };

    users.push(record);
    saveUsers(users);
    saveSession({ userId: record.id });

    return {
      ...buildUserPayload(record),
      requires_email_verification: false,
      fakeBackend: true,
    };
  },

  async logoutMember() {
    clearSession();
    return { success: true, fakeBackend: true };
  },

  async requestPasswordReset(email) {
    requireUserByEmail(email);
    return { success: true, fakeBackend: true };
  },

  async updateMemberProfile(updates) {
    const { user, users } = requireCurrentUser();
    const nextProfile = mergeProfile(user.profile, updates);

    const nextUsers = users.map((entry) => (
      entry.id === user.id
        ? {
            ...entry,
            email: normalizeEmail(nextProfile.account_info?.email || entry.email),
            profile: nextProfile,
          }
        : entry
    ));

    saveUsers(nextUsers);
    const nextUser = nextUsers.find((entry) => entry.id === user.id);

    return {
      success: true,
      profile: nextUser.profile,
      fakeBackend: true,
    };
  },

  async submitContactMessage({ name, email, message }) {
    const existing = readJson('aac_fake_contact_messages_v1', []);
    existing.unshift({
      id: makeId('contact'),
      name,
      email,
      message,
      createdAt: new Date().toISOString(),
    });
    writeJson('aac_fake_contact_messages_v1', existing);
    return { success: true, fakeBackend: true };
  },

  async getLatestPodcasts() {
    return {
      podcasts: defaultPodcasts,
      fakeBackend: true,
    };
  },
};

export const shouldUseFakeMemberDb = () => {
  if (import.meta.env.VITE_USE_FAKE_DB === 'true') {
    return true;
  }
  if (typeof window !== 'undefined' && window.AAC_MEMBER_PORTAL_CONFIG) {
    const cfg = window.AAC_MEMBER_PORTAL_CONFIG;
    if (cfg.apiBase || cfg.restNonce) {
      return false;
    }
  }
  return !import.meta.env.VITE_WORDPRESS_API_BASE;
};

export const shouldDisableFakeMemberFallback = () =>
  import.meta.env.VITE_DISABLE_FAKE_MEMBER_DB_FALLBACK === 'true';
