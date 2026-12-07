/* Database API layer for Suncare Medical Diagnostics */

import { supabase } from './supabase.js';

// ═══════════ TEST CATALOGUE ═══════════

export async function getCategories() {
  const { data, error } = await supabase
    .from('test_categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  if (error) throw error;
  return data;
}

export async function getTests(filters = {}) {
  let q = supabase
    .from('tests')
    .select('*, test_categories(name, slug)')
    .eq('is_active', true)
    .order('name');

  if (filters.categoryId) q = q.eq('category_id', filters.categoryId);
  if (filters.search) q = q.ilike('name', `%${filters.search}%`);
  if (filters.homeCollection) q = q.eq('home_collection_ok', true);

  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function getTestById(id) {
  const { data, error } = await supabase
    .from('tests')
    .select('*, test_categories(name, slug)')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function getPackages() {
  const { data, error } = await supabase
    .from('packages')
    .select('*, package_tests(test_id, tests(name, price))')
    .eq('is_active', true)
    .order('price');
  if (error) throw error;
  return data;
}

// ═══════════ BOOKINGS ═══════════

export async function createBooking({ patientId, bookingRef, appointmentDate, appointmentTime, collectionMethod, totalAmount, items, patientNotes, homeCollection }) {
  const { data: booking, error: bErr } = await supabase
    .from('bookings')
    .insert({
      booking_ref: bookingRef,
      patient_id: patientId,
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
      collection_method: collectionMethod,
      total_amount: totalAmount,
      patient_notes: patientNotes,
      status: 'pending',
      payment_status: 'unpaid',
    })
    .select()
    .single();

  if (bErr) throw bErr;

  const bookingItems = items.map((item) => ({
    booking_id: booking.id,
    test_id: item.testId || null,
    package_id: item.packageId || null,
    item_name: item.name,
    item_price: item.price,
  }));

  const { error: iErr } = await supabase.from('booking_items').insert(bookingItems);
  if (iErr) throw iErr;

  // Create payment record
  const { error: pErr } = await supabase.from('payments').insert({
    booking_id: booking.id,
    expected_amount: totalAmount,
    status: 'unpaid',
  });
  if (pErr) throw pErr;

  // Home collection details
  if (collectionMethod === 'home_collection' && homeCollection) {
    const { error: hErr } = await supabase.from('home_collections').insert({
      booking_id: booking.id,
      address: homeCollection.address,
      landmark: homeCollection.landmark,
      phone: homeCollection.phone,
      directions: homeCollection.directions,
      service_area_id: homeCollection.serviceAreaId,
      extra_fee: homeCollection.extraFee || 0,
    });
    if (hErr) throw hErr;
  }

  return booking;
}

export async function getPatientBookings(patientId) {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, booking_items(*, tests(name)), payments(*), home_collections(*)')
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getBookingByRef(ref) {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, booking_items(*, tests(name)), payments(*), home_collections(*), patients(user_id, full_name, phone, email, patient_number)')
    .eq('booking_ref', ref)
    .single();
  if (error) throw error;
  return data;
}

// ═══════════ APPOINTMENTS ═══════════

export async function getAppointmentConfig() {
  const { data, error } = await supabase
    .from('appointment_config')
    .select('*')
    .eq('is_active', true)
    .order('day_of_week');
  if (error) throw error;
  return data;
}

export async function getBlockedDates() {
  const { data, error } = await supabase
    .from('blocked_dates')
    .select('*')
    .gte('date', new Date().toISOString().split('T')[0]);
  if (error) throw error;
  return data;
}

export async function getBookingsForDate(date) {
  const { data, error } = await supabase
    .from('bookings')
    .select('appointment_time')
    .eq('appointment_date', date)
    .not('status', 'in', '("cancelled","rejected")');
  if (error) throw error;
  return data;
}

// ═══════════ SERVICE AREAS ═══════════

export async function getServiceAreas() {
  const { data, error } = await supabase
    .from('service_areas')
    .select('*')
    .eq('is_active', true)
    .order('name');
  if (error) throw error;
  return data;
}

// ═══════════ PAYMENTS ═══════════

export async function uploadReceipt(bookingId, file) {
  const ext = file.name.split('.').pop().toLowerCase();
  const path = `receipts/${bookingId}/${Date.now()}.${ext}`;

  const { error: upErr } = await supabase.storage
    .from('receipts')
    .upload(path, file, { upsert: false });
  if (upErr) throw upErr;

  const { error: dbErr } = await supabase
    .from('payments')
    .update({
      receipt_path: path,
      receipt_filename: file.name,
      submitted_at: new Date().toISOString(),
      status: 'pending_verification',
    })
    .eq('booking_id', bookingId)
    .eq('status', 'unpaid');
  if (dbErr) throw dbErr;

  await supabase
    .from('bookings')
    .update({ payment_status: 'pending_verification' })
    .eq('id', bookingId);

  return path;
}

// ═══════════ RESULTS ═══════════

export async function getPatientResults(patientId) {
  const { data, error } = await supabase
    .from('results')
    .select('*')
    .eq('patient_id', patientId)
    .eq('status', 'published')
    .order('published_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getResultFileUrl(path) {
  const { data, error } = await supabase.storage
    .from('results')
    .createSignedUrl(path, 300); // 5-minute expiry
  if (error) throw error;
  return data.signedUrl;
}

// ═══════════ CONVERSATIONS ═══════════

export async function getOrCreateConversation(patientId) {
  const { data: existing } = await supabase
    .from('conversations')
    .select('*')
    .eq('patient_id', patientId)
    .in('status', ['open'])
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (existing) return existing;

  const { data, error } = await supabase
    .from('conversations')
    .insert({ patient_id: patientId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getMessages(conversationId) {
  const { data, error } = await supabase
    .from('messages')
    .select('*, profiles(full_name, role)')
    .eq('conversation_id', conversationId)
    .order('created_at');
  if (error) throw error;
  return data;
}

export async function sendMessage(conversationId, senderId, senderRole, content) {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: senderId,
      sender_role: senderRole,
      content: content.trim().slice(0, 4000),
    })
    .select()
    .single();
  if (error) throw error;

  await supabase
    .from('conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', conversationId);

  return data;
}

// ═══════════ NOTIFICATIONS ═══════════

export async function getNotifications(userId, unreadOnly = false) {
  let q = supabase
    .from('notifications')
    .select('*')
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (unreadOnly) q = q.eq('is_read', false);

  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function markNotificationRead(id) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', id);
  if (error) throw error;
}

export async function markAllNotificationsRead(userId) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', userId)
    .eq('is_read', false);
  if (error) throw error;
}

async function sendPush(recipientIds, title, body, url) {
  try {
    await supabase.functions.invoke('push-notify', {
      body: { recipientIds, title, body, url },
    });
  } catch (e) {
    console.warn('[Push] send error:', e.message);
  }
}

export async function createNotification({ recipientId, type = 'general', title, message, relatedId, url }) {
  const row = { recipient_id: recipientId, type, title, message };
  if (relatedId) row.related_id = relatedId;
  const { error } = await supabase.from('notifications').insert(row);
  if (error) console.warn('[Notify] insert error:', error.message);
  sendPush([recipientId], title, message, url);
}

export async function notifyAllStaff({ type = 'general', title, message, relatedId, url }) {
  const { data: staffProfiles } = await supabase
    .from('profiles')
    .select('id')
    .in('role', ['admin', 'receptionist', 'lab_personnel', 'accountant']);
  if (!staffProfiles?.length) return;
  const ids = staffProfiles.map(p => p.id);
  const rows = ids.map(id => {
    const row = { recipient_id: id, type, title, message };
    if (relatedId) row.related_id = relatedId;
    return row;
  });
  const { error } = await supabase.from('notifications').insert(rows);
  if (error) console.warn('[Notify] staff insert error:', error.message);
  sendPush(ids, title, message, url || '/admin/index.html');
}

// ═══════════ SETTINGS ═══════════

export async function getSetting(key) {
  const { data, error } = await supabase
    .from('settings')
    .select('value')
    .eq('key', key)
    .single();
  if (error) return null;
  return data.value;
}

export async function getSettings(keys) {
  const { data, error } = await supabase
    .from('settings')
    .select('key, value')
    .in('key', keys);
  if (error) throw error;
  return Object.fromEntries((data || []).map((r) => [r.key, r.value]));
}

// ═══════════ ADMIN API ═══════════

export async function getAllBookings(filters = {}) {
  let q = supabase
    .from('bookings')
    .select('*, booking_items(*, tests(name)), payments(*), home_collections(*), patients(user_id, full_name, phone, email, patient_number)', { count: 'exact' })
    .order('created_at', { ascending: false });

  if (filters.status) q = q.eq('status', filters.status);
  if (filters.paymentStatus) q = q.eq('payment_status', filters.paymentStatus);
  if (filters.dateFrom) q = q.gte('appointment_date', filters.dateFrom);
  if (filters.dateTo) q = q.lte('appointment_date', filters.dateTo);
  if (filters.search) q = q.or(`booking_ref.ilike.%${filters.search}%,patients.full_name.ilike.%${filters.search}%`);
  if (filters.limit) q = q.limit(filters.limit);
  if (filters.offset) q = q.range(filters.offset, filters.offset + (filters.limit || 20) - 1);

  const { data, error, count } = await q;
  if (error) throw error;
  return { data, count };
}

export async function updateBookingStatus(bookingId, status, notes) {
  const updates = { status };
  if (notes) updates.admin_notes = notes;
  const { error } = await supabase.from('bookings').update(updates).eq('id', bookingId);
  if (error) throw error;
}

export async function verifyPayment(paymentId, staffId, approved, reason) {
  const updates = {
    status: approved ? 'verified' : 'rejected',
    verified_by: staffId,
    verified_at: new Date().toISOString(),
  };
  if (!approved) updates.rejection_reason = reason;

  const { data: payment, error: pErr } = await supabase
    .from('payments')
    .update(updates)
    .eq('id', paymentId)
    .select('booking_id')
    .single();
  if (pErr) throw pErr;

  await supabase
    .from('bookings')
    .update({ payment_status: approved ? 'verified' : 'rejected' })
    .eq('id', payment.booking_id);

  if (approved) {
    await supabase
      .from('bookings')
      .update({ status: 'confirmed' })
      .eq('id', payment.booking_id)
      .eq('status', 'pending');
  }

  return payment;
}

export async function getAllPatients(filters = {}) {
  let q = supabase
    .from('patients')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false });

  if (filters.search) {
    q = q.or(`full_name.ilike.%${filters.search}%,patient_number.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`);
  }
  if (filters.limit) q = q.limit(filters.limit);
  if (filters.offset) q = q.range(filters.offset, filters.offset + (filters.limit || 20) - 1);

  const { data, error, count } = await q;
  if (error) throw error;
  return { data, count };
}

export async function createTest(testData) {
  const { data, error } = await supabase.from('tests').insert(testData).select().single();
  if (error) throw error;
  return data;
}

export async function updateTest(id, testData) {
  const { error } = await supabase.from('tests').update(testData).eq('id', id);
  if (error) throw error;
}

export async function uploadResult(file, patientId, bookingId, testId, testName, uploadedBy) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['pdf', 'jpg', 'jpeg', 'png'].includes(ext)) {
    throw new Error('Only PDF, JPEG and PNG files are accepted.');
  }
  const fileType = ext === 'jpg' ? 'jpeg' : ext;
  const path = `results/${patientId}/${bookingId}/${Date.now()}.${ext}`;

  const { error: upErr } = await supabase.storage.from('results').upload(path, file);
  if (upErr) throw upErr;

  const { data, error: dbErr } = await supabase.from('results').insert({
    patient_id: patientId,
    booking_id: bookingId,
    test_id: testId,
    test_name: testName,
    file_path: path,
    file_type: fileType,
    original_filename: file.name,
    uploaded_by: uploadedBy,
    status: 'pending_approval',
  }).select().single();
  if (dbErr) throw dbErr;
  return data;
}

export async function approveResult(resultId, staffId) {
  const { error } = await supabase.from('results').update({
    status: 'approved',
    approved_by: staffId,
    approved_at: new Date().toISOString(),
  }).eq('id', resultId);
  if (error) throw error;
}

export async function publishResult(resultId) {
  const { error } = await supabase.from('results').update({
    status: 'published',
    published_at: new Date().toISOString(),
  }).eq('id', resultId).eq('status', 'approved');
  if (error) throw error;
}

export async function getDashboardStats() {
  const today = new Date().toISOString().split('T')[0];

  const [patients, bookings, pendingPayments, todayAppts, homeCollections, processing, pendingResults, unreadMessages] = await Promise.all([
    supabase.from('patients').select('id', { count: 'exact', head: true }),
    supabase.from('bookings').select('id', { count: 'exact', head: true }),
    supabase.from('payments').select('id', { count: 'exact', head: true }).eq('status', 'pending_verification'),
    supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('appointment_date', today).not('status', 'in', '("cancelled","rejected")'),
    supabase.from('home_collections').select('id', { count: 'exact', head: true }).eq('status', 'pending_review'),
    supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'processing'),
    supabase.from('results').select('id', { count: 'exact', head: true }).eq('status', 'pending_approval'),
    supabase.from('messages').select('id', { count: 'exact', head: true }).eq('is_read', false).eq('sender_role', 'patient'),
  ]);

  return {
    totalPatients: patients.count || 0,
    totalBookings: bookings.count || 0,
    pendingPayments: pendingPayments.count || 0,
    todayAppointments: todayAppts.count || 0,
    pendingHomeCollections: homeCollections.count || 0,
    processingTests: processing.count || 0,
    pendingResults: pendingResults.count || 0,
    unreadMessages: unreadMessages.count || 0,
  };
}
