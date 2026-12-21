"use client";

import { useEffect, useRef, useState } from "react";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import PageHeader from "@/components/ui/PageHeader";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Icon, { type IconName } from "@/components/ui/Icon";
import Stepper from "@/components/ui/Stepper";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { cx } from "@/components/ui/cx";

const ROLES: { role: "Volunteer" | "Mentor"; icon: IconName; title: string; body: string; points: [string, string] }[] = [
  {
    role: "Volunteer",
    icon: "hub",
    title: "Apply as Volunteer",
    body: "Contribute skills to local projects and grow your professional portfolio while helping the community scale.",
    points: ["Gain real-world experience", "Network with industry leaders"],
  },
  {
    role: "Mentor",
    icon: "school",
    title: "Apply as Mentor",
    body: "Guide talent and share industry expertise. Shape the next generation of engineers in Jammu & Kashmir.",
    points: ["Establish leadership status", "Impact the regional ecosystem"],
  },
];

const STEPS = ["Step 1: Choose Role", "Step 2: Your Info", "Step 3: Bio & Skills"];

function roleOf(bio: string | null): { tag: "VOLUNTEER" | "MENTOR" | "MEMBER"; text: string } {
  const b = bio || "";
  if (b.startsWith("[VOLUNTEER]")) return { tag: "VOLUNTEER", text: b.replace("[VOLUNTEER]", "").trim() };
  if (b.startsWith("[MENTOR]")) return { tag: "MENTOR", text: b.replace("[MENTOR]", "").trim() };
  return { tag: "MEMBER", text: b };
}

interface MemberDoc {
  id: string;
  fullName: string | null;
  githubUsername: string;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
}

export default function JoinCommunity() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState<"Volunteer" | "Mentor" | "">("");

  // Form inputs
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [githubUsername, setGithubUsername] = useState("");
  const [locationInput, setLocationInput] = useState("");
  const [skills, setSkills] = useState("");
  const [bio, setBio] = useState("");
  const [publicConsent, setPublicConsent] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const inFlight = useRef(false);

  // Dynamic public members fetched from database
  const [members, setMembers] = useState<MemberDoc[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  useEffect(() => {
    fetch("/api/members")
      .then((res) => res.json())
      .then((data) => {
        if (data.docs) {
          setMembers(data.docs);
        }
      })
      .catch((err) => console.error("Failed to fetch members:", err))
      .finally(() => setLoadingMembers(false));
  }, []);

  const goToStep = (stepNumber: number) => {
    // Validate step transition when going forward
    if (stepNumber > currentStep) {
      const stepErrors: Record<string, string> = {};
      if (currentStep === 1 && !selectedRole) {
        stepErrors.role = "Please select a contribution path to proceed.";
      }
      if (currentStep === 2) {
        if (!fullName.trim() || fullName.trim().length < 2) {
          stepErrors.fullName = "Please enter your full name.";
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim() || !emailRegex.test(email.trim())) {
          stepErrors.email = "Please enter a valid email address.";
        }
      }
      if (Object.keys(stepErrors).length > 0) {
        setErrors(stepErrors);
        return;
      }
    }

    setErrors({});
    setCurrentStep(stepNumber);
  };

  const handleRoleSelect = (role: "Volunteer" | "Mentor") => {
    setSelectedRole(role);
    setErrors((prev) => ({ ...prev, role: "" }));
    // Auto advance smoothly after brief feedback delay
    setTimeout(() => {
      setCurrentStep(2);
    }, 350);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalErrors: Record<string, string> = {};

    if (!selectedRole) {
      finalErrors.role = "Please select a role.";
    }
    if (!fullName.trim() || fullName.trim().length < 2) {
      finalErrors.fullName = "Full name is required.";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      finalErrors.email = "Valid email address is required.";
    }
    if (!skills.trim()) {
      finalErrors.skills = "Please list at least one skill or technology.";
    }
    if (!bio.trim() || bio.trim().length < 10) {
      finalErrors.bio = "Please write a brief bio (at least 10 characters).";
    }

    if (Object.keys(finalErrors).length > 0) {
      setErrors(finalErrors);
      return;
    }

    if (inFlight.current) return;
    inFlight.current = true;
    setErrors({});
    setSubmitError("");
    setIsSubmitting(true);

    try {
      // Save application into D1 database via /api/join endpoint
      const response = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: selectedRole,
          fullName,
          email,
          githubUsername: githubUsername.trim() || undefined,
          location: locationInput.trim() || undefined,
          skills,
          bio,
        }),
      });

      if (!response.ok) {
        throw new Error(`Join submission failed: ${response.status}`);
      }
      setIsSubmitted(true);
    } catch (err) {
      console.error("Submission error:", err);
      setSubmitError("Something went wrong while submitting your application. Please try again.");
    } finally {
      inFlight.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar active="join" />
      <main id="main" className="flex-grow">
        <PageHeader
          kicker="04 — Interactive Journey"
          title="Shape the Future of J&K Technology"
          subtitle="Join a community of builders, innovators, and mentors dedicated to advancing open source in the region."
          align="center"
        />

        <section className="mx-auto max-w-[1000px] px-6 py-12 md:py-16">
          {!isSubmitted ? (
            <>
              <Stepper steps={STEPS} current={currentStep} onStepClick={goToStep} isEnabled={(i) => i <= currentStep + 1} />

              <form onSubmit={handleSubmit} noValidate className="mt-10">
                {currentStep === 1 && (
                  <div>
                    <div className="text-center">
                      <h2 className="font-display text-[26px] font-semibold tracking-[-0.03em] text-fg md:text-[30px]">How would you like to contribute?</h2>
                      <p className="mt-2 text-muted">Choose the path that best fits your experience.</p>
                    </div>
                    <div className="mt-8 grid gap-4 md:grid-cols-2">
                      {ROLES.map((r) => {
                        const on = selectedRole === r.role;
                        return (
                          <button
                            key={r.role}
                            type="button"
                            aria-pressed={on}
                            onClick={() => handleRoleSelect(r.role)}
                            className={cx(
                              "relative flex flex-col rounded-[20px] border bg-card p-7 text-left transition-[border-color,transform] duration-200 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0",
                              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                              on ? "border-accent shadow-[0_0_0_3px_rgba(255,106,43,.15)]" : "border-line hover:border-[#333]",
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cx("absolute top-7 right-7 grid size-5 place-items-center rounded-full border-2", on ? "border-accent" : "border-line-strong")}
                            >
                              {on && <span className="size-2.5 rounded-full bg-accent" />}
                            </span>
                            <span aria-hidden="true" className="grid size-12 place-items-center rounded-xl border border-line-strong bg-[#141414] text-xl text-accent">
                              <Icon name={r.icon} />
                            </span>
                            <span className="mt-5 block font-display text-[22px] font-semibold tracking-[-0.03em] text-fg">{r.title}</span>
                            <span className="mt-2 block text-[15px] leading-relaxed text-muted">{r.body}</span>
                            <span className="mt-5 block space-y-2">
                              {r.points.map((pt) => (
                                <span key={pt} className="flex items-center gap-2 text-sm text-[#d4d4d4]">
                                  <Icon name="check" className="text-ok" /> {pt}
                                </span>
                              ))}
                            </span>
                            <span className={cx("mt-6 inline-flex font-mono text-xs", on ? "text-accent" : "text-dim")}>
                              {on ? "Selected Path" : "Select Path"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.role && <p role="alert" className="mt-4 text-center text-sm text-bad">{errors.role}</p>}
                  </div>
                )}

                {currentStep === 2 && (
                  <Card className="mx-auto max-w-[680px] p-6 md:p-9">
                    <h2 className="font-display text-[26px] font-semibold tracking-[-0.03em] text-fg">Tell us who you are</h2>
                    <p className="mt-2 text-muted">Let&apos;s start with some basic details for your public profile.</p>
                    <div className="mt-7 grid gap-x-4 sm:grid-cols-2 [&>div]:!mt-5 sm:[&>div:nth-child(-n+2)]:!mt-0 [&>div:first-child]:!mt-0">
                      <TextField id="fullName" label="Full Name" placeholder="John Doe" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} error={errors.fullName} />
                      <TextField id="email" label="Email Address" type="email" placeholder="john@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
                      <TextField id="githubUsername" label="GitHub Username (Optional)" placeholder="e.g. johndoe" value={githubUsername} onChange={(e) => setGithubUsername(e.target.value)} />
                      <TextField id="location" label="Location / City (Optional)" placeholder="e.g. Srinagar, J&K" value={locationInput} onChange={(e) => setLocationInput(e.target.value)} />
                    </div>
                    <div className="mt-8 flex justify-between gap-3 border-t border-line pt-6">
                      <Button variant="ghost" onClick={() => goToStep(1)}>
                        <Icon name="arrow-left" /> Back
                      </Button>
                      <Button onClick={() => goToStep(3)}>
                        Continue to Skills <Icon name="arrow-right" />
                      </Button>
                    </div>
                  </Card>
                )}

                {currentStep === 3 && (
                  <Card className="mx-auto max-w-[680px] p-6 md:p-9">
                    <h2 className="font-display text-[26px] font-semibold tracking-[-0.03em] text-fg">Showcase your expertise</h2>
                    <p className="mt-2 text-muted">Highlight your skills and what you bring to the community.</p>
                    <div className="mt-7">
                      <TextField id="skills" label="Skills (Comma separated)" placeholder="React, Python, Open Source Governance, Content Writing" value={skills} onChange={(e) => setSkills(e.target.value)} error={errors.skills} />
                      <TextAreaField id="bio" label="Bio" placeholder="Tell us about your journey and why you want to join JKOSI..." value={bio} onChange={(e) => setBio(e.target.value)} error={errors.bio} />
                      <div className="mt-6 rounded-xl border border-line-strong bg-[#090909] p-4">
                        <label htmlFor="publicConsent" className="flex cursor-pointer items-start gap-3">
                          <input id="publicConsent" type="checkbox" checked={publicConsent} onChange={(e) => setPublicConsent(e.target.checked)} className="mt-1 size-4 shrink-0 accent-[#ff6a2b]" />
                          <span>
                            <span className="block text-sm font-semibold text-fg">Public Consent</span>
                            <span className="mt-1 block text-sm leading-relaxed text-muted">I consent to displaying my profile information on the JKOSI public directory.</span>
                          </span>
                        </label>
                      </div>
                    </div>
                    {submitError && (
                      <p role="alert" className="mt-6 rounded-[10px] border border-bad-border/60 bg-[#1a0b0c] px-4 py-3 text-sm text-bad">
                        {submitError}
                      </p>
                    )}
                    <div className="mt-8 flex justify-between gap-3 border-t border-line pt-6">
                      <Button variant="ghost" onClick={() => goToStep(2)}>
                        <Icon name="arrow-left" /> Back
                      </Button>
                      <Button type="submit" variant="orange" disabled={isSubmitting}>
                        {isSubmitting ? "Submitting..." : "Submit Application"}
                      </Button>
                    </div>
                  </Card>
                )}
              </form>
            </>
          ) : (
            <Card className="mx-auto max-w-[620px] px-6 py-14 text-center md:px-12">
              <span aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-2xl border border-[#1f3a2a] bg-[#0b1710] text-2xl text-ok">
                <Icon name="check" />
              </span>
              <h2 role="status" className="mt-6 font-display text-[30px] font-bold tracking-[-0.03em] text-fg">Welcome to JKOSI!</h2>
              <p className="mt-3 leading-relaxed text-muted">
                Your application as a <b className="text-fg">{selectedRole}</b> has been received. Our community team will reach out to you shortly.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button href="/projects">Explore Directory</Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setIsSubmitted(false);
                    setCurrentStep(1);
                    setSelectedRole("");
                  }}
                >
                  Submit Another
                </Button>
              </div>
            </Card>
          )}
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-[1200px] px-6 py-16 md:py-[100px]">
            <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="font-display text-[32px] leading-[1.05] font-bold tracking-[-0.04em] text-fg md:text-[44px]">Meet the Community</h2>
                <p className="mt-3 text-muted">Join these experts and contributors building our regional ecosystem.</p>
              </div>
              <Button href="/projects" variant="ghost">
                View Full Directory <Icon name="arrow-right" />
              </Button>
            </div>

            {loadingMembers ? (
              <p aria-live="polite" className="py-10 text-center font-mono text-sm text-dim">Loading community members...</p>
            ) : members.length > 0 ? (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {members.map((member) => {
                  const { tag, text } = roleOf(member.bio);
                  const displayName = member.fullName || (member.githubUsername ? `@${member.githubUsername}` : "Community Member");
                  const showGithub = member.githubUsername && !member.githubUsername.startsWith("user-");
                  return (
                    <li key={member.id} className="min-w-0">
                      <Card className="flex h-full flex-col p-6">
                        <div className="flex items-start gap-3.5">
                          <Avatar
                            name={displayName}
                            src={member.avatarUrl || (showGithub ? `https://github.com/${member.githubUsername}.png?size=96` : null)}
                            size={48}
                          />
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate font-display text-[17px] font-semibold text-fg">{displayName}</h3>
                            <span
                              className={cx(
                                "mt-1.5 inline-block rounded-[5px] border px-1.5 py-0.5 font-mono text-[10px]",
                                tag === "MENTOR" && "border-[#4a2a17] bg-accent-deep text-accent-soft",
                                tag === "VOLUNTEER" && "border-[#1f3a2a] text-[#9fe3b8]",
                                tag === "MEMBER" && "border-line-strong text-muted",
                              )}
                            >
                              {tag}
                            </span>
                          </div>
                        </div>
                        {text && <p className="mt-4 line-clamp-3 text-sm leading-relaxed break-words text-muted">{text}</p>}
                        <div className="mt-auto flex items-center justify-between gap-3 pt-5 font-mono text-xs text-dim">
                          <span className="truncate">{member.location || "JKOSI Ecosystem"}</span>
                          {showGithub && (
                            <a
                              href={`https://github.com/${member.githubUsername}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex shrink-0 items-center gap-1 text-muted transition-colors hover:text-accent"
                            >
                              @{member.githubUsername} <Icon name="external" />
                            </a>
                          )}
                        </div>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Card className="px-6 py-16 text-center">
                <h3 className="font-display text-xl font-semibold text-fg">No Public Members Listed Yet</h3>
                <p className="mx-auto mt-2 max-w-[480px] text-[15px] leading-relaxed text-muted">
                  Be the first to join! Submit your application above to be featured in the JKOSI public directory once approved.
                </p>
              </Card>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
