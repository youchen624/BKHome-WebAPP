import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { BrowserRouter, Routes, Route, useSearchParams } from "react-router";
import type { UserProfile, UserProfileInput } from "@bkhome/core";
import { UpdateUserProfileSchema } from "@bkhome/core";
import "./ProfileForm.css";
import { http } from "../../lib/api-client";
import "../../shared/btn.css";

export function ProfileForm() {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const data = await http<UserProfile>("/users/me");
        setProfile(data);
      } catch (e: any) {
        setError(e.message || "Failed to load");
      } finally {
        setIsLoading(false);
      }
    }

    fetchProfile();
    return () => {};
  }, []);

  const logoutHandler = async () => {
    try {
      const response = await fetch("/api/v1/auth/logout", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        // setUser(null);
        window.location.href = "/login";
      }
    } catch (e) {
      console.error("Error on logging out", e);
    }
  };

  const submitHandler = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!profile) return;
    const parsed = UpdateUserProfileSchema.safeParse(profile);
  };
  const pwdSubmitHandler = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
  };

  if (isLoading) return <div>Loading User's Profile</div>;
  if (!profile) return <div>No User Profile</div>;
  if (error) return <div>Error: {error}</div>;
  return (
    <div
      style={{
        // display: "flex",
        // justifyContent: "center",
        // margin: "0 auto",
        // overflowX: "auto",
        alignItems: "center",
        padding: "0 20px 80px 20px",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <form className="profile-form" onSubmit={submitHandler}>
        <legend
          style={{
            fontSize: "20px",
            fontWeight: "600",
            marginBottom: "16px",
            padding: "0",
          }}
        >
          Profile
        </legend>
        <div
          className="form-columns"
          style={{
            display: "flex",
            flexDirection: "row",
          }}
        >
          <fieldset>
            <label htmlFor="username">User Name</label>
            <input
              id="username"
              className="mb10px text-input"
              type="text"
              name="username"
              value={profile?.username}
              onChange={(ev) =>
                setProfile({ ...profile, username: ev.target.value })
              }
              autoComplete="username"
              placeholder="Username"
              required
            ></input>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              className="mb10px text-input"
              type="email"
              name="email"
              value={profile?.email}
              onChange={(ev) =>
                setProfile({ ...profile, email: ev.target.value })
              }
              autoComplete="email"
              placeholder="email"
              required
            ></input>
          </fieldset>
          <fieldset>
            <label htmlFor="display_name">Display Name</label>
            <input
              id="display_name"
              className="mb10px text-input"
              type="text"
              name="display_name"
              value={profile?.displayName}
              onChange={(ev) =>
                setProfile({ ...profile, displayName: ev.target.value })
              }
              autoComplete="nickname"
              placeholder="Display Name"
              required
            ></input>
            <label htmlFor="invitation_token">Invitation Token</label>
            <input
              id="invitation_token"
              className="mb10px text-input"
              type="text"
              name="invitation_token"
              value={profile?.invitationToken ?? "null"}
              autoComplete="nope"
              placeholder="Invitation Token"
              style={{
                cursor: "not-allowed",
              }}
              required
              disabled
            />
          </fieldset>
        </div>

        <div className="form-button-div">
          <button type="button" className="btn-danger" onClick={logoutHandler}>
            Logout
          </button>
          <button type="submit" className="btn-submit">
            Save
          </button>
        </div>
      </form>

      <form action="none" className="profile-form" onSubmit={pwdSubmitHandler}>
        <legend
          style={{
            fontSize: "20px",
            fontWeight: "600",
            marginBottom: "16px",
            padding: "0",
          }}
        >
          Password
        </legend>
        <div className="form-columns">
          <fieldset>
            <label htmlFor="current-password">Current Password</label>
            <input
              id="current-password"
              className="mb10px text-input"
              type="password"
              name="current-password"
              autoComplete="current-password"
              placeholder="Current Password"
              required
            />
            <label htmlFor="new-password">New Password</label>
            <input
              id="new-password"
              className="mb10px text-input"
              type="password"
              name="new-password"
              autoComplete="new-password"
              placeholder="New Password"
              required
            />
          </fieldset>
        </div>
        <div
          className="form-button-div"
          style={{
            gap: "40px",
          }}
        >
          <a href="forgot" className="disable a-button">
            Forgot Password
          </a>
          <button type="submit" className="a-button">
            Change Password
          </button>
        </div>
      </form>
    </div>
  );
}
