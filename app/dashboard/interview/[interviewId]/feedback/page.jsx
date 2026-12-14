"use client";
import React, { useEffect, useState, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

const Feedback = ({ params }) => {
  const router = useRouter();
  const [feedbackList, setFeedbackList] = useState([]);
  const [overallFeedback, setOverallFeedback] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeedback();
  }, []);

  const fetchFeedback = async () => {
  try {
      const res = await fetch(`/api/interviews/${params.interviewId}/feedback`);

      if (!res.ok) throw new Error("Failed to fetch feedback");

      const data = await res.json();

      setFeedbackList(data.answers || []);
      setOverallFeedback(data.overallFeedback || null);

    } catch (err) {ss
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const overallRating = overallFeedback?.overallScore ?? 0;

  if (loading) {
    return (
      <div className="p-10 text-gray-500">Loading your feedback...</div>
    );
  }

  return (
    <div className="p-10">
      {feedbackList.length === 0 ? (
        <h2 className="font-bold text-xl text-gray-500 my-5">
          No interview feedback record found.
        </h2>
      ) : (
        <>
          <h2 className="text-3xl font-bold text-green-500">Congratulations!</h2>
          <h2 className="font-bold text-2xl">Here is your interview feedback</h2>
          <h2 className="text-primary text-lg my-3">
            Your overall interview rating{" "}
            <strong
              className={overallRating >= 5 ? "text-green-500" : "text-red-600"}
            >
              {overallRating}
              <span className="text-black">/10</span>
            </strong>
          </h2>
          <h2 className="text-sm text-gray-500">
            Find below each question with the correct answer, your answer, and
            feedback for improvement.
          </h2>

          {overallFeedback && (
            <div className="mt-6 p-5 border rounded-lg bg-gray-50">
              <h2 className="text-xl font-bold mb-3">
                Overall Performance Analysis
              </h2>

              <p className="text-gray-700">
                {overallFeedback.overallFeedback}
              </p>

              <div className="grid md:grid-cols-4 gap-4 mt-5">
                <div className="p-3 border rounded-lg bg-white">
                  <p className="text-sm text-gray-500">Technical Accuracy</p>
                  <p className="text-xl font-bold">
                    {overallFeedback.technicalAccuracy}/10
                  </p>
                </div>

                <div className="p-3 border rounded-lg bg-white">
                  <p className="text-sm text-gray-500">Depth of Knowledge</p>
                  <p className="text-xl font-bold">
                    {overallFeedback.depthOfKnowledge}/10
                  </p>
                </div>

                <div className="p-3 border rounded-lg bg-white">
                  <p className="text-sm text-gray-500">Problem Solving</p>
                  <p className="text-xl font-bold">
                    {overallFeedback.problemSolving}/10
                  </p>
                </div>

                <div className="p-3 border rounded-lg bg-white">
                  <p className="text-sm text-gray-500">Clarity</p>
                  <p className="text-xl font-bold">
                    {overallFeedback.clarity}/10
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <strong>Interview Readiness: </strong>
                {overallFeedback.interviewReadiness}
              </div>

              <div className="grid md:grid-cols-2 gap-5 mt-6">
                <div className="p-4 border rounded-lg bg-green-50">
                  <h3 className="font-bold text-green-700 text-lg mb-2">
                    Technical Strengths
                  </h3>

                  <ul className="list-disc ml-5 space-y-2">
                    {overallFeedback.strengths?.map((strength, index) => (
                      <li key={index}>{strength}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 border rounded-lg bg-red-50">
                  <h3 className="font-bold text-red-700 text-lg mb-2">
                    Areas for Improvement
                  </h3>

                  <ul className="list-disc ml-5 space-y-2">
                    {overallFeedback.weaknesses?.map((weakness, index) => (
                      <li key={index}>{weakness}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <h3 className="font-bold text-xl mb-3">
                    Topic-wise Performance
                  </h3>

                  <div className="grid md:grid-cols-2 gap-4">
                    {overallFeedback.topicWisePerformance?.map((topic, index) => (
                      <div
                        key={index}
                        className="p-4 border rounded-lg bg-white"
                      >
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold">
                            {topic.topic}
                          </h4>

                          <span className="font-bold text-primary">
                            {topic.score}/10
                          </span>
                        </div>

                        <p className="text-sm text-gray-600 mt-2">
                          {topic.feedback}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 p-5 border rounded-lg bg-blue-50">
                  <h3 className="font-bold text-xl text-blue-700 mb-3">
                    Personalized Improvement Roadmap
                  </h3>

                  <ol className="list-decimal ml-5 space-y-3">
                    {overallFeedback.improvementRoadmap?.map((step, index) => (
                      <li key={index} className="text-gray-700">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

              </div>

            </div>
          )}

          {feedbackList.map((item, index) => (
            <Collapsible key={index} className="mt-7">
              <CollapsibleTrigger className="p-2 bg-secondary rounded-lg my-2 text-left flex justify-between gap-7 w-full">
                {item.question} <ChevronDown className="h-5 w-5 shrink-0" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="flex flex-col gap-2">
                  <h2 className="text-red-500 p-2 border rounded-lg">
                    <strong>Rating: </strong>{item.rating}
                  </h2>
                  <h2 className="p-2 border rounded-lg bg-red-50 text-sm text-red-900">
                    <strong>Your Answer: </strong>{item.userAns}
                  </h2>
                  <h2 className="p-2 border rounded-lg bg-green-50 text-sm text-green-900">
                    <strong>Correct Answer: </strong>{item.correctAns}
                  </h2>
                  <h2 className="p-2 border rounded-lg bg-blue-50 text-sm text-primary-900">
                    <strong>Feedback: </strong>{item.feedback}
                  </h2>
                </div>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </>
      )}
      <Button className="mt-6" onClick={() => router.replace("/dashboard")}>
        Go Home
      </Button>
    </div>
  );
};

export default Feedback;
