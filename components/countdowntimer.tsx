import { useState, useEffect } from "react";

interface TimeLeft {
  days: number;
  hours: string; // Updated to string for formatting
  minutes: string; // Updated to string for formatting
  seconds: string; // Updated to string for formatting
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
      return { days: 0, hours: "00", minutes: "00", seconds: "00" };
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24)
      .toString()
      .padStart(2, "0");
    const minutes = Math.floor((difference / (1000 * 60)) % 60)
      .toString()
      .padStart(2, "0");
    const seconds = Math.floor((difference / 1000) % 60)
      .toString()
      .padStart(2, "0");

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
        newTimeLeft.hours === "00" &&
        newTimeLeft.minutes === "00" &&
        newTimeLeft.seconds === "00"
      ) {
        clearInterval(timer);
        if (onTimerEnd) onTimerEnd();
      }
    }, 1000);

    return () => clearInterval(timer); // Cleanup on unmount
  }, [endDate, onTimerEnd]);

  if (timeLeft.days === 0 && timeLeft.hours === "00" && timeLeft.minutes === "00" && timeLeft.seconds === "00") {
    return <p>This video is no longer available.</p>;
  }

  return (
    <div>
      {shortForm ? (
        <>
          EXPIRING in {timeLeft.days} DAYS and {timeLeft.hours}:{timeLeft.minutes}:{timeLeft.seconds}
        </>
      ) : (
        <>
          EXPIRING in {timeLeft.days} Days, {timeLeft.hours} Hours, {timeLeft.minutes} Minutes, {timeLeft.seconds} Seconds
        </>
      )}
    </div>
  );
}
