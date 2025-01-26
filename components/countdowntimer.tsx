import { useState, useEffect } from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface CountdownTimerProps {
  endDate: string | Date; // Accepts ISO string or Date object
  onTimerEnd?: () => void;
  shortForm?: boolean;
}

export default function CountdownTimer({ endDate, onTimerEnd, shortForm = true }: CountdownTimerProps) {
  const calculateTimeLeft = (): TimeLeft => {
    const now = new Date();
    const endTime = new Date(endDate);
    const difference = endTime.getTime() - now.getTime();

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / (1000 * 60)) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    return { days, hours, minutes, seconds };
  };

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);

      // If the timer ends, clear the interval and call the onTimerEnd callback
      if (
        newTimeLeft.days === 0 &&
        newTimeLeft.hours === 0 &&
        newTimeLeft.minutes === 0 &&
        newTimeLeft.seconds === 0
      ) {
        clearInterval(timer);
        if (onTimerEnd) onTimerEnd();
      }
    }, 1000);

    return () => clearInterval(timer); // Cleanup on unmount
  }, [endDate, onTimerEnd]);

  if (timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0) {
    return <p>This video is no longer available.</p>;
  }

  return (
    <div>
      {shortForm ? (
        <>
          EXPIRING in {timeLeft.days} D : {timeLeft.hours} H : {timeLeft.minutes} M : {timeLeft.seconds} S
        </>
      ) : (
        <>
          EXPIRING in {timeLeft.days} Days, {timeLeft.hours} Hours, {timeLeft.minutes} Minutes, {timeLeft.seconds} Seconds
        </>
      )}
    </div>
  );
}
