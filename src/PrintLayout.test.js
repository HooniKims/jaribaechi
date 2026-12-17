import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import PrintLayout from './components/PrintLayout';

describe('Hero and PrintLayout live-shuffling countdown', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test('App renders typographic hero heading without editorial-classroom.jpg', () => {
    const { container } = render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: '학급 자리배치' })
    ).toBeInTheDocument();

    const heroImages = container.querySelectorAll('img');
    expect(heroImages).toHaveLength(0);
    expect(container.innerHTML).not.toContain('editorial-classroom.jpg');
  });

  test('PrintLayout shows 10-second floating countdown over live-shuffling seats and reveals final seats on skip', () => {
    const settings = {
      grade: 1,
      classNumber: 2,
      studentCount: 4,
      maleCount: 2,
      femaleCount: 2,
      seatArrangement: 'pair',
      pairingType: 'mixed',
    };

    const students = [
      { number: '1', name: '김철수', gender: 'male' },
      { number: '2', name: '이영희', gender: 'female' },
      { number: '3', name: '박민수', gender: 'male' },
      { number: '4', name: '최수진', gender: 'female' },
    ];

    const seatData = {
      grid: [
        [
          { occupied: true, studentName: '김철수', studentId: '1', studentType: 'male' },
          { occupied: true, studentName: '이영희', studentId: '2', studentType: 'female' },
        ],
        [
          { occupied: true, studentName: '박민수', studentId: '3', studentType: 'male' },
          { occupied: true, studentName: '최수진', studentId: '4', studentType: 'female' },
        ],
      ],
      gridSize: { rows: 2, cols: 2 },
      verticalAisles: [],
      students,
      settings,
      skipAnimation: false,
      arrangedAt: '2026-12-17T00:00:00.000Z',
    };

    const { container } = render(
      <PrintLayout
        settings={settings}
        seatData={seatData}
        onBack={jest.fn()}
        onRearrange={jest.fn()}
        onUpdateSeatData={jest.fn()}
        printOptions={{ displayType: 'nameAndId', isFlipped: false, isLandscape: false }}
        onPrintOptionsChange={jest.fn()}
      />
    );

    const countdownOverlay = container.querySelector('.countdown-overlay');
    expect(countdownOverlay).toBeInTheDocument();
    expect(container.querySelector('.countdown-number')).toHaveTextContent('10');
    expect(container.querySelector('.shuffle-modal-card')).not.toBeInTheDocument();

    const seatGrid = container.querySelector('.sheet-seat-grid');
    expect(seatGrid).toBeInTheDocument();
    expect(container.querySelectorAll('.sheet-seat-card.occupied')).toHaveLength(4);

    const skipButton = screen.getByRole('button', { name: '건너뛰기' });
    fireEvent.click(skipButton);

    expect(container.querySelector('.countdown-overlay')).not.toBeInTheDocument();
    expect(screen.getByText('김철수')).toBeInTheDocument();
    expect(screen.getByText('이영희')).toBeInTheDocument();
    expect(screen.getByText('박민수')).toBeInTheDocument();
    expect(screen.getByText('최수진')).toBeInTheDocument();
  });
});
