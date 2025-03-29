import { useEffect, useState } from 'react';
import { useBanner } from '@/context/bannerContext';

const quotes = [
  "A Joyful Face is always a Beautiful Face - Sadhguru",
  "Are you here to experience life or to think about it - Sadhguru",
  "The universe is not human-centric. Every life form has a role to play – that is the beauty of it - Sadhguru",
  "If you are a little playful with life, every moment is a celebration - Sadhguru",
  "Rest is the basis of all activity. Stillness is the basis of all Dynamism - Sadhguru",
  "The very life within you is longing to be Blissful, because Blissfulness is the nature of the source of creation - Sadhguru",
  "With firm likes and dislikes, you shut your doors to the many possibilities of life - Sadhguru",
  "There is magic everywhere. If you learn how to live it, life is nothing short of a daily miracle - Sadhguru",
  "‘I do not know’ is not a negative state of mind. Every discovery has come from this realization - Sadhguru",
  "Living an exuberant life is only possible when you are able to dance upon the uncertainties of life - Sadhguru",
  "Enlightenment happens quietly, like the blossoming of a flower - Sadhguru",
  "Virtue is not about practicing morality. The greatest virtue is to be inclusive of all Life - Sadhguru",
  "Confidence without clarity is always a disaster - Sadhguru",
  "Life is inclusive. Only your mind is exclusive - Sadhguru",
  "Peace is not the highest goal in life. It is the most fundamental requirement - Sadhguru",
  "Empowered by life energy, imagination shall manifest as Reality - Sadhguru",
  "Joy is not an achievement. It should be the natural ambience of your life - Sadhguru",
  "Success will come easy once you function at your full potential - Sadhguru",
  "People who are bursting with life do not need a purpose to live. Life is a purpose unto itself - Sadhguru",
  "Smartness is only socially valuable. Intelligence is the way of nature - Sadhguru",
  "What you do is up to you, but you must do it consciously. That is what it means to be human - Sadhguru",
  "A spiritual process is not a divorce from life. It is an irrevocable love affair with life - Sadhguru",
  "Yoga is about rising to a new level of balance and competence in all aspects of life - Sadhguru",
  "The more you identify with your mind, the further away you are from Your Self - Sadhguru",
  "Fundamentally, the only thing you can give is yourself - Sadhguru",
  "Whatever you need will just happen if you keep your energies exuberant and focused - Sadhguru",
  "It is not how much you do – how you do it is what makes life beautiful - Sadhguru",
  "The greatest fulfillment in life is to do something which is much larger than yourself - Sadhguru",
  "Once you enjoy the inner pleasures of your being, external pleasures will seem rudimentary - Sadhguru",
  "When you become conscious of your mortality, you will live life with maximum zest - Sadhguru",
  "Meditation is a quality, not an act - Sadhguru",
  "Life is not a question of use. It is magnificent, just the way it is - Sadhguru",
  "In the end, who you are is what will manifest in the world - Sadhguru",
  "By itself, reality is simple. It is ignorance that makes it complex - Sadhguru"
]


export default function Banner() {
  const { isBannerVisible, setBannerVisible } = useBanner();
  const [quote, setQuote] = useState('');

  useEffect(() => {
    // Pick a random quote once on mount
    const randomIndex = Math.floor(Math.random() * quotes.length);
    setQuote(quotes[randomIndex]);
  }, []);

  if (!isBannerVisible) return null;

  return (
    <div className="top-0 left-0 right-0 bg-gradient-to-r from-sky-600 to-indigo-800 text-white flex items-center justify-center py-4 z-50">
      {/* Close button on the left side */}
      <button
        className="absolute right-4 text-xl font-bold"
        onClick={() => setBannerVisible(false)}
        aria-label="Close banner"
      >
        ×
      </button>
      {/* Add right padding so the text doesn't cover the button */}
      <span className="text-center font-medium pl-10 pr-10">
        {quote}
      </span>
    </div>
  );
}
