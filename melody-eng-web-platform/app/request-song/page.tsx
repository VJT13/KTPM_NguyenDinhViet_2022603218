"use client";

import React from "react"

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Music,
  Search,
  ThumbsUp,
  Clock,
  CheckCircle,
  Send,
  TrendingUp,
  Filter,
  Plus,
  Loader2,
  ChevronUp,
  User,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const existingRequests = [
  {
    id: 1,
    song: "Anti-Hero",
    artist: "Taylor Swift",
    votes: 234,
    status: "approved",
    requestedBy: "MusicFan99",
    requestedAt: "2024-01-15",
    userVoted: true,
  },
  {
    id: 2,
    song: "Flowers",
    artist: "Miley Cyrus",
    votes: 189,
    status: "in-progress",
    requestedBy: "LearnEnglish",
    requestedAt: "2024-01-18",
    userVoted: false,
  },
  {
    id: 3,
    song: "Cruel Summer",
    artist: "Taylor Swift",
    votes: 156,
    status: "pending",
    requestedBy: "SwiftieForever",
    requestedAt: "2024-01-20",
    userVoted: true,
  },
  {
    id: 4,
    song: "Vampire",
    artist: "Olivia Rodrigo",
    votes: 142,
    status: "pending",
    requestedBy: "OliviaFan",
    requestedAt: "2024-01-22",
    userVoted: false,
  },
  {
    id: 5,
    song: "Unholy",
    artist: "Sam Smith & Kim Petras",
    votes: 128,
    status: "approved",
    requestedBy: "PopLover",
    requestedAt: "2024-01-10",
    userVoted: false,
  },
  {
    id: 6,
    song: "Last Night",
    artist: "Morgan Wallen",
    votes: 98,
    status: "pending",
    requestedBy: "CountryBoy",
    requestedAt: "2024-01-25",
    userVoted: false,
  },
  {
    id: 7,
    song: "Calm Down",
    artist: "Rema & Selena Gomez",
    votes: 87,
    status: "in-progress",
    requestedBy: "AfroBeats",
    requestedAt: "2024-01-12",
    userVoted: true,
  },
  {
    id: 8,
    song: "Kill Bill",
    artist: "SZA",
    votes: 76,
    status: "pending",
    requestedBy: "RnBQueen",
    requestedAt: "2024-01-28",
    userVoted: false,
  },
];

const statusConfig = {
  pending: {
    label: "Pending Review",
    color: "bg-yellow-500/20 text-yellow-500",
    icon: Clock,
  },
  "in-progress": {
    label: "In Progress",
    color: "bg-blue-500/20 text-blue-500",
    icon: Loader2,
  },
  approved: {
    label: "Added",
    color: "bg-green-500/20 text-green-500",
    icon: CheckCircle,
  },
};

export default function RequestSongPage() {
  const [requests, setRequests] = useState(existingRequests);
  const [showForm, setShowForm] = useState(false);
  const [songName, setSongName] = useState("");
  const [artistName, setArtistName] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"votes" | "recent">("votes");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleVote = (id: number) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              votes: r.userVoted ? r.votes - 1 : r.votes + 1,
              userVoted: !r.userVoted,
            }
          : r
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const newRequest = {
      id: requests.length + 1,
      song: songName,
      artist: artistName,
      votes: 1,
      status: "pending" as const,
      requestedBy: "You",
      requestedAt: new Date().toISOString().split("T")[0],
      userVoted: true,
    };
    
    setRequests((prev) => [newRequest, ...prev]);
    setIsSubmitting(false);
    setSubmitted(true);
    setSongName("");
    setArtistName("");
    
    setTimeout(() => {
      setSubmitted(false);
      setShowForm(false);
    }, 2000);
  };

  const filteredRequests = requests
    .filter((r) => filterStatus === "all" || r.status === filterStatus)
    .sort((a, b) => {
      if (sortBy === "votes") return b.votes - a.votes;
      return (
        new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()
      );
    });

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-28 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Request a Song
              </h1>
              <p className="text-muted-foreground">
                Vote for songs you want to learn or submit new requests
              </p>
            </div>
            <Button onClick={() => setShowForm(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              New Request
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-card border border-border rounded-2xl p-4 text-center">
              <Music className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">
                {requests.length}
              </p>
              <p className="text-sm text-muted-foreground">Total Requests</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-4 text-center">
              <TrendingUp className="w-6 h-6 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">
                {requests.filter((r) => r.status === "in-progress").length}
              </p>
              <p className="text-sm text-muted-foreground">In Progress</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-4 text-center">
              <CheckCircle className="w-6 h-6 text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">
                {requests.filter((r) => r.status === "approved").length}
              </p>
              <p className="text-sm text-muted-foreground">Added</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Filter:</span>
            </div>
            {["all", "pending", "in-progress", "approved"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                  filterStatus === status
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {status === "all"
                  ? "All"
                  : status === "in-progress"
                    ? "In Progress"
                    : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}

            <div className="ml-auto flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Sort:</span>
              <button
                onClick={() => setSortBy("votes")}
                className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                  sortBy === "votes"
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                Most Voted
              </button>
              <button
                onClick={() => setSortBy("recent")}
                className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                  sortBy === "recent"
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                Recent
              </button>
            </div>
          </div>

          {/* Request List */}
          <div className="space-y-3">
            {filteredRequests.map((request, index) => {
              const status = statusConfig[request.status as keyof typeof statusConfig];
              const StatusIcon = status.icon;

              return (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-card border border-border rounded-2xl p-4 flex items-center gap-4"
                >
                  {/* Vote Button */}
                  <button
                    onClick={() => handleVote(request.id)}
                    className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${
                      request.userVoted
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <ChevronUp className="w-5 h-5" />
                    <span className="font-bold text-sm">{request.votes}</span>
                  </button>

                  {/* Song Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-foreground truncate">
                        {request.song}
                      </h3>
                      <Badge variant="outline" className={status.color}>
                        <StatusIcon
                          className={`w-3 h-3 mr-1 ${
                            request.status === "in-progress" ? "animate-spin" : ""
                          }`}
                        />
                        {status.label}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {request.artist}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {request.requestedBy}
                      </span>
                      <span>
                        {new Date(request.requestedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Empty State */}
          {filteredRequests.length === 0 && (
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No requests found with the current filter
              </p>
            </div>
          )}

          {/* Request Form Modal */}
          <AnimatePresence>
            {showForm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
                onClick={() => !isSubmitting && setShowForm(false)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-card border border-border rounded-3xl p-8 max-w-md w-full"
                >
                  {submitted ? (
                    <div className="text-center py-8">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4"
                      >
                        <CheckCircle className="w-10 h-10 text-green-500" />
                      </motion.div>
                      <h3 className="text-xl font-bold text-foreground mb-2">
                        Request Submitted!
                      </h3>
                      <p className="text-muted-foreground">
                        We&apos;ll review your request soon
                      </p>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-2xl font-bold text-foreground mb-2">
                        Request a New Song
                      </h2>
                      <p className="text-muted-foreground mb-6">
                        Tell us which song you&apos;d like to learn
                      </p>

                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-2">
                            Song Name
                          </label>
                          <input
                            type="text"
                            value={songName}
                            onChange={(e) => setSongName(e.target.value)}
                            placeholder="Enter song name"
                            className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-foreground mb-2">
                            Artist Name
                          </label>
                          <input
                            type="text"
                            value={artistName}
                            onChange={(e) => setArtistName(e.target.value)}
                            placeholder="Enter artist name"
                            className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                            required
                          />
                        </div>

                        <div className="flex gap-3 pt-4">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowForm(false)}
                            disabled={isSubmitting}
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 gap-2"
                          >
                            {isSubmitting ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Submitting...
                              </>
                            ) : (
                              <>
                                <Send className="w-4 h-4" />
                                Submit
                              </>
                            )}
                          </Button>
                        </div>
                      </form>
                    </>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
