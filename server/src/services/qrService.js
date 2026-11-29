const QRCode = require('qrcode');

class QRService {
  async generateTicketQR(booking) {
    try {
      // Encoded structured payload for turnstile gates & ticket inspectors
      const payload = JSON.stringify({
        org: 'NHSRCL-MAHSR',
        pnr: booking.pnr,
        train: booking.train_number,
        date: booking.journey_date,
        from: booking.from_station_name,
        to: booking.to_station_name,
        coach: booking.coach_number,
        seats: booking.seat_numbers,
        class: booking.coach_class,
        gate: booking.gate,
        verified: true,
        hash: Buffer.from(`${booking.pnr}:${booking.journey_date}`).toString('base64')
      });

      const qrDataUrl = await QRCode.toDataURL(payload, {
        errorCorrectionLevel: 'H',
        margin: 1,
        color: {
          dark: '#0B1930', // MAHSR Navy
          light: '#FFFFFF'
        },
        width: 250
      });

      return {
        qrDataUrl,
        payload
      };
    } catch (err) {
      console.error('Error generating QR code:', err);
      throw err;
    }
  }
}

module.exports = new QRService();
