export const DEFAULT_VENUE_LAYOUT = [
  { id: 'L1', name: 'L-Outer', columns: 10, rows: 12, type: 'guest' },
  { id: 'L2', name: 'L-Inner', columns: 10, rows: 12, type: 'guest' },
  { id: 'CL', name: 'C-Left', columns: 14, rows: 15, type: 'student' },
  { id: 'CR', name: 'C-Right', columns: 14, rows: 15, type: 'student' },
  { id: 'R1', name: 'R-Inner', columns: 10, rows: 12, type: 'guest' },
  { id: 'R2', name: 'R-Outer', columns: 10, rows: 12, type: 'guest' },
];

export const generateFullSeatMap = (bookedSeats = [], layoutConfig = DEFAULT_VENUE_LAYOUT) => {
  const bookedMap = {};
  bookedSeats.forEach(seat => {
    bookedMap[seat.seatNumber] = seat;
  });

  return layoutConfig.map(section => {
    const seats = [];
    for (let r = 1; r <= section.rows; r++) {
      const rowLetter = String.fromCharCode(64 + r); // A, B, C...
      for (let c = 1; c <= section.columns; c++) {
        const seatNumber = `${section.id}-${rowLetter}${c}`;
        const bookedSeat = bookedMap[seatNumber];
        const isGap = Array.isArray(section.gapSeats) && section.gapSeats.includes(seatNumber);
        
        if (isGap) {
          seats.push({
            id: `gap-${seatNumber}`,
            number: seatNumber,
            isGap: true
          });
        } else if (bookedSeat) {
          seats.push({
            id: bookedSeat.id || seatNumber,
            number: seatNumber,
            status: bookedSeat.status === 'cancelled' ? 'available' : 'booked',
            seatType: bookedSeat.seatType || section.type,
            guestName: bookedSeat.guestName || bookedSeat.occupant,
            studentName: bookedSeat.user?.fullName || bookedSeat.studentName
          });
        } else {
          seats.push({
            id: `empty-${seatNumber}`,
            number: seatNumber,
            status: 'available',
            seatType: section.type
          });
        }
      }
    }
    return {
      ...section,
      seats
    };
  });
};
