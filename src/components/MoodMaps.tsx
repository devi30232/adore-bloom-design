import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Globe, TrendingUp } from "lucide-react";

interface MoodMapData {
  location: string;
  country: string;
  moodScore: number;
  dominantMood: string;
  totalPosts: number;
  coordinates: [number, number];
}

export const MoodMaps = () => {
  // 🌍 Default Static Mood Data
  const [globalMoodData, setGlobalMoodData] = useState<MoodMapData[]>([
    {
      location: "New York",
      country: "USA",
      moodScore: 4.2,
      dominantMood: "😊",
      totalPosts: 1250,
      coordinates: [40.7128, -74.006],
    },
    {
      location: "London",
      country: "UK",
      moodScore: 3.8,
      dominantMood: "🌧️",
      totalPosts: 980,
      coordinates: [51.5074, -0.1278],
    },
    {
      location: "Tokyo",
      country: "Japan",
      moodScore: 4.5,
      dominantMood: "🌸",
      totalPosts: 2100,
      coordinates: [35.6762, 139.6503],
    },
    {
      location: "Sydney",
      country: "Australia",
      moodScore: 4.7,
      dominantMood: "☀️",
      totalPosts: 750,
      coordinates: [-33.8688, 151.2093],
    },
    {
      location: "Paris",
      country: "France",
      moodScore: 4.1,
      dominantMood: "💝",
      totalPosts: 890,
      coordinates: [48.8566, 2.3522],
    },
    {
      location: "São Paulo",
      country: "Brazil",
      moodScore: 4.6,
      dominantMood: "🎉",
      totalPosts: 1100,
      coordinates: [-23.5505, -46.6333],
    },
    {
      location: "Mumbai",
      country: "India",
      moodScore: 4.3,
      dominantMood: "🙏",
      totalPosts: 1500,
      coordinates: [19.076, 72.8777],
    },
    {
      location: "Cairo",
      country: "Egypt",
      moodScore: 3.9,
      dominantMood: "🌅",
      totalPosts: 420,
      coordinates: [30.0444, 31.2357],
    },
  ]);

  const [selectedLocation, setSelectedLocation] = useState<MoodMapData | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // 🕐 Update the “last updated” time every minute
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // 🎨 Mood color scale
  const getMoodColor = (score: number) => {
    if (score >= 4.5) return "#32CD32"; // Very Happy
    if (score >= 4.0) return "#FFD700"; // Happy
    if (score >= 3.5) return "#FFA500"; // Neutral
    if (score >= 3.0) return "#FF69B4"; // Slightly Sad
    return "#87CEEB"; // Sad
  };

  // 📊 Weighted global average mood
  const getGlobalAverage = () => {
    const totalWeighted = globalMoodData.reduce(
      (sum, data) => sum + data.moodScore * data.totalPosts,
      0
    );
    const totalPosts = globalMoodData.reduce((sum, data) => sum + data.totalPosts, 0);
    return (totalWeighted / totalPosts).toFixed(1);
  };

  // 🚀 OPTIONAL: Fetch live data from backend (MySQL)
  // useEffect(() => {
  //   fetch(`${import.meta.env.VITE_API_URL}/api/moods/global`)
  //     .then((res) => res.json())
  //     .then((data) => setGlobalMoodData(data))
  //     .catch((err) => console.error("Error fetching mood data:", err));
  // }, []);

  return (
    <Card className="bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-emerald-950 dark:to-blue-950 border-emerald-200 dark:border-emerald-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
          <Globe className="h-5 w-5" />
          Global Mood Map
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 🌍 Global Stats */}
        <div className="text-center p-3 rounded-lg bg-white/50 dark:bg-gray-800/50">
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {getGlobalAverage()}/5
          </div>
          <div className="text-xs text-muted-foreground">Global Mood Average</div>
          <div className="text-xs text-muted-foreground">
            Updated: {currentTime.toLocaleTimeString()}
          </div>
        </div>

        {/* 📍 Location List */}
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {globalMoodData
            .sort((a, b) => b.moodScore - a.moodScore)
            .map((location) => (
              <div
                key={location.location}
                className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                  selectedLocation?.location === location.location
                    ? "border-emerald-400 bg-emerald-50/50 dark:bg-emerald-900/20"
                    : "border-white/30 dark:border-gray-600/30 bg-white/30 dark:bg-gray-800/30"
                }`}
                onClick={() => setSelectedLocation(location)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin
                      className="h-4 w-4"
                      style={{ color: getMoodColor(location.moodScore) }}
                    />
                    <div>
                      <div className="font-medium text-sm">{location.location}</div>
                      <div className="text-xs text-muted-foreground">
                        {location.country}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      <span className="text-lg">{location.dominantMood}</span>
                      <Badge
                        style={{ backgroundColor: getMoodColor(location.moodScore) }}
                        className="text-white text-xs"
                      >
                        {location.moodScore}/5
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {location.totalPosts} posts
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* 🧭 Selected Location Details */}
        {selectedLocation && (
          <div className="p-4 rounded-lg border-2 border-emerald-200 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-900/20">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">
                {selectedLocation.location}, {selectedLocation.country}
              </h4>
              <span className="text-2xl">{selectedLocation.dominantMood}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground">Mood Score</div>
                <div className="font-medium">{selectedLocation.moodScore}/5</div>
              </div>
              <div>
                <div className="text-muted-foreground">Total Posts</div>
                <div className="font-medium">{selectedLocation.totalPosts}</div>
              </div>
            </div>

            <div className="mt-2 text-xs text-muted-foreground">
              Coordinates: {selectedLocation.coordinates[0]},{" "}
              {selectedLocation.coordinates[1]}
            </div>
          </div>
        )}

        {/* 📈 Trending Section */}
        <div className="text-center">
          <Badge variant="outline" className="flex items-center gap-1 w-fit mx-auto">
            <TrendingUp className="h-3 w-3" />
            Sydney is feeling the happiest today! 🇦🇺
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};
