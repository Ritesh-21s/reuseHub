const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { server } = require('../server');

let baseUrl = '';
let userAToken = '';
let userBToken = '';
let userAId = '';
let userBId = '';
let sellListingId = '';
let rentListingId = '';
let rentRequestId = '';
let conversationId = '';

const uniqueSuffix = Date.now();
const userAEmail = `studentA_${uniqueSuffix}@reusehub.test`;
const userBEmail = `studentB_${uniqueSuffix}@reusehub.test`;

async function api(path, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe('ReuseHub API Integration Tests', () => {
  before(async () => {
    await connectDB();
    await new Promise((resolve) => {
      server.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await mongoose.connection.close();
  });

  it('GET /api/health returns 200', async () => {
    const { status, data } = await api('/health');
    assert.equal(status, 200);
    assert.equal(data.success, true);
  });

  it('Registers User A and User B, rejects duplicate email', async () => {
    const resA = await api('/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Student A',
        email: userAEmail,
        password: 'Password123',
        confirmPassword: 'Password123',
        college: 'NIT Test',
        department: 'CSE',
        yearOfStudy: '3rd Year',
      },
    });
    assert.equal(resA.status, 201);
    userAToken = resA.data.data.token;
    userAId = resA.data.data.user._id;

    const dup = await api('/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Student A Dup',
        email: userAEmail,
        password: 'Password123',
        confirmPassword: 'Password123',
        college: 'NIT Test',
        department: 'CSE',
        yearOfStudy: '3rd Year',
      },
    });
    assert.equal(dup.status, 409);

    const resB = await api('/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Student B',
        email: userBEmail,
        password: 'Password123',
        confirmPassword: 'Password123',
        college: 'NIT Test',
        department: 'ECE',
        yearOfStudy: '2nd Year',
      },
    });
    assert.equal(resB.status, 201);
    userBToken = resB.data.data.token;
    userBId = resB.data.data.user._id;
  });

  it('Logs in and verifies /auth/me & rejects unauthenticated requests', async () => {
    const loginRes = await api('/auth/login', {
      method: 'POST',
      body: { email: userAEmail, password: 'Password123' },
    });
    assert.equal(loginRes.status, 200);

    const meRes = await api('/auth/me', { token: userAToken });
    assert.equal(meRes.status, 200);
    assert.equal(meRes.data.data.user.email, userAEmail.toLowerCase());

    const unauth = await api('/auth/me');
    assert.equal(unauth.status, 401);
  });

  it('Creates Sell and Rent listings and enforces ownership', async () => {
    const sellRes = await api('/listings', {
      method: 'POST',
      token: userAToken,
      body: {
        title: 'Casio fx-991EX Calculator',
        description: 'Like new scientific calculator used for 1 semester.',
        category: 'Calculators',
        condition: 'Like New',
        listingType: 'sell',
        images: [{ url: 'https://placehold.co/400x300', publicId: 'test_calc_1', isPrimary: true }],
        sellDetails: { price: 800, negotiable: true },
        pickupDetails: {
          college: 'NIT Test',
          campusLocation: 'Main Block',
          preferredLocation: 'Library',
        },
      },
    });
    assert.equal(sellRes.status, 201);
    sellListingId = sellRes.data.data.listing._id;

    const rentRes = await api('/listings', {
      method: 'POST',
      token: userAToken,
      body: {
        title: 'Arduino Uno Kit',
        description: 'Complete Arduino Uno starter kit with breadboard and sensors.',
        category: 'Project Kits',
        condition: 'Good',
        listingType: 'rent',
        images: [{ url: 'https://placehold.co/400x300', publicId: 'test_kit_1', isPrimary: true }],
        rentDetails: { pricePerDay: 50, minDuration: 1, maxDuration: 14 },
        pickupDetails: {
          college: 'NIT Test',
          campusLocation: 'ECE Block',
          preferredLocation: 'Lab 2',
        },
      },
    });
    assert.equal(rentRes.status, 201);
    rentListingId = rentRes.data.data.listing._id;

    // Ownership check: User B cannot delete User A's listing
    const forbidden = await api(`/listings/${sellListingId}`, {
      method: 'DELETE',
      token: userBToken,
    });
    assert.equal(forbidden.status, 403);
  });

  it('Searches and filters listings on GET /api/listings', async () => {
    const res = await api('/listings?search=Casio&listingType=sell');
    assert.equal(res.status, 200);
    assert.ok(res.data.data.listings.some((l) => l._id === sellListingId));
  });

  it('Adds and removes wishlist items', async () => {
    const addRes = await api(`/wishlist/${sellListingId}`, {
      method: 'POST',
      token: userBToken,
    });
    assert.equal(addRes.status, 201);

    const listRes = await api('/wishlist', { token: userBToken });
    assert.equal(listRes.status, 200);
    assert.ok(listRes.data.data.items.some((i) => i.listing._id === sellListingId));

    const delRes = await api(`/wishlist/${sellListingId}`, {
      method: 'DELETE',
      token: userBToken,
    });
    assert.equal(delRes.status, 200);
  });

  it('Handles rental request, overlap prevention, completion, and review', async () => {
    // Prevent requesting own listing
    const selfReq = await api('/requests', {
      method: 'POST',
      token: userAToken,
      body: {
        listingId: rentListingId,
        requestType: 'rent',
        rentPeriod: { startDate: '2026-12-20', returnDate: '2026-12-22' },
      },
    });
    assert.equal(selfReq.status, 400);

    // User B sends rental request
    const reqRes = await api('/requests', {
      method: 'POST',
      token: userBToken,
      body: {
        listingId: rentListingId,
        requestType: 'rent',
        rentPeriod: { startDate: '2026-12-20', returnDate: '2026-12-22' },
        message: 'Need it for my mini project',
      },
    });
    assert.equal(reqRes.status, 201);
    rentRequestId = reqRes.data.data.request._id;

    // User A accepts
    const accRes = await api(`/requests/${rentRequestId}/accept`, {
      method: 'PATCH',
      token: userAToken,
    });
    assert.equal(accRes.status, 200);

    // Overlapping rental request rejected (409)
    const overlapRes = await api('/requests', {
      method: 'POST',
      token: userBToken,
      body: {
        listingId: rentListingId,
        requestType: 'rent',
        rentPeriod: { startDate: '2026-12-21', returnDate: '2026-12-23' },
      },
    });
    assert.equal(overlapRes.status, 409);

    // Complete request
    const compRes = await api(`/requests/${rentRequestId}/complete`, {
      method: 'PATCH',
      token: userAToken,
    });
    assert.equal(compRes.status, 200);

    // User B submits review
    const revRes = await api('/reviews', {
      method: 'POST',
      token: userBToken,
      body: {
        transactionRequestId: rentRequestId,
        rating: 5,
        comment: 'Great kit and smooth handover!',
      },
    });
    assert.equal(revRes.status, 201);

    // Duplicate review rejected
    const dupRev = await api('/reviews', {
      method: 'POST',
      token: userBToken,
      body: { transactionRequestId: rentRequestId, rating: 4 },
    });
    assert.equal(dupRev.status, 409);
  });

  it('Handles conversations, messages, notifications, and reports', async () => {
    const convRes = await api('/conversations', {
      method: 'POST',
      token: userBToken,
      body: { listingId: sellListingId },
    });
    assert.equal(convRes.status, 200);
    conversationId = convRes.data.data.conversation._id;

    const msgRes = await api(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      token: userBToken,
      body: { text: 'Hi, is this calculator still available?' },
    });
    assert.equal(msgRes.status, 201);

    const getMsgRes = await api(`/conversations/${conversationId}/messages`, {
      token: userAToken,
    });
    assert.equal(getMsgRes.status, 200);
    assert.equal(getMsgRes.data.data.messages.length, 1);

    const reportRes = await api('/reports', {
      method: 'POST',
      token: userBToken,
      body: {
        listingId: sellListingId,
        reason: 'Other',
        description: 'Integration test report',
      },
    });
    assert.equal(reportRes.status, 201);
  });

  it('Cleans up test listings', async () => {
    const del1 = await api(`/listings/${sellListingId}`, { method: 'DELETE', token: userAToken });
    const del2 = await api(`/listings/${rentListingId}`, { method: 'DELETE', token: userAToken });
    assert.equal(del1.status, 200);
    assert.equal(del2.status, 200);
  });
});
