// Business rule: fee = consultationFee, or 80% of it (rounded to nearest rupee) for video.
function computeFee(consultationFee, visitType) {
  return visitType === 'video' ? Math.round(consultationFee * 0.8) : consultationFee;
}

// e.g. MS1733650000000482
function generateAppointmentNo() {
  const random = Math.floor(100 + Math.random() * 900); // 3 random digits
  return `MS${Date.now()}${random}`;
}

module.exports = { computeFee, generateAppointmentNo };
