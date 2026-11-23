export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          avatar_url: string | null;
          college: string;
          grad_year: string;
          role_title: string;
          bio: string;
          skills: string[];
          github_handle: string | null;
          linkedin_url: string | null;
          available_for_hackathons: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          avatar_url?: string | null;
          college?: string;
          grad_year?: string;
          role_title?: string;
          bio?: string;
          skills?: string[];
          github_handle?: string | null;
          linkedin_url?: string | null;
          available_for_hackathons?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          avatar_url?: string | null;
          college?: string;
          grad_year?: string;
          role_title?: string;
          bio?: string;
          skills?: string[];
          github_handle?: string | null;
          linkedin_url?: string | null;
          available_for_hackathons?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          author_id: string;
          title: string;
          tagline: string;
          description: string;
          category: "AI & ML" | "Web Apps" | "Mobile & IoT" | "Open Source" | "Web3 / Crypto" | "Game Dev";
          stage: "Idea" | "Prototyping" | "In Development" | "Beta Launch" | "Hackathon";
          tags: string[];
          github_url: string | null;
          demo_url: string | null;
          stars_count: number;
          is_featured: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          author_id: string;
          title: string;
          tagline: string;
          description: string;
          category: "AI & ML" | "Web Apps" | "Mobile & IoT" | "Open Source" | "Web3 / Crypto" | "Game Dev";
          stage: "Idea" | "Prototyping" | "In Development" | "Beta Launch" | "Hackathon";
          tags?: string[];
          github_url?: string | null;
          demo_url?: string | null;
          stars_count?: number;
          is_featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          author_id?: string;
          title?: string;
          tagline?: string;
          description?: string;
          category?: "AI & ML" | "Web Apps" | "Mobile & IoT" | "Open Source" | "Web3 / Crypto" | "Game Dev";
          stage?: "Idea" | "Prototyping" | "In Development" | "Beta Launch" | "Hackathon";
          tags?: string[];
          github_url?: string | null;
          demo_url?: string | null;
          stars_count?: number;
          is_featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      project_roles: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          open_slots: number;
          filled_slots: number;
          skills_needed: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          open_slots?: number;
          filled_slots?: number;
          skills_needed?: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          title?: string;
          open_slots?: number;
          filled_slots?: number;
          skills_needed?: string[];
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_roles_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          }
        ];
      };
      applications: {
        Row: {
          id: string;
          project_id: string;
          role_id: string;
          applicant_id: string;
          message: string;
          status: "pending" | "accepted" | "rejected";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          role_id: string;
          applicant_id: string;
          message: string;
          status?: "pending" | "accepted" | "rejected";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          role_id?: string;
          applicant_id?: string;
          message?: string;
          status?: "pending" | "accepted" | "rejected";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "applications_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "applications_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "project_roles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "applications_applicant_id_fkey";
            columns: ["applicant_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      developer_connections: {
        Row: {
          id: string;
          sender_id: string;
          receiver_id: string;
          status: "pending" | "connected" | "rejected";
          created_at: string;
        };
        Insert: {
          id?: string;
          sender_id: string;
          receiver_id: string;
          status?: "pending" | "connected" | "rejected";
          created_at?: string;
        };
        Update: {
          id?: string;
          sender_id?: string;
          receiver_id?: string;
          status?: "pending" | "connected" | "rejected";
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "developer_connections_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "developer_connections_receiver_id_fkey";
            columns: ["receiver_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          type: "application_received" | "application_accepted" | "application_rejected" | "connection_received" | "connection_accepted" | "general";
          link: string | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          type: "application_received" | "application_accepted" | "application_rejected" | "connection_received" | "connection_accepted" | "general";
          link?: string | null;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          message?: string;
          type?: "application_received" | "application_accepted" | "application_rejected" | "connection_received" | "connection_accepted" | "general";
          link?: string | null;
          is_read?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
