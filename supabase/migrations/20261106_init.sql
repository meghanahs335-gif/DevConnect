-- ====================================================================
-- DevConnect Production Database Schema Migration
-- Features: Profiles, Projects, Roles, Applications, Connections, Notifications
-- Includes full Row-Level Security (RLS) policies and automated triggers
-- ====================================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USER PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  college TEXT DEFAULT 'University Student',
  grad_year TEXT DEFAULT '2026',
  role_title TEXT DEFAULT 'Full-Stack Developer',
  bio TEXT DEFAULT 'Building software and exploring new technologies.',
  skills TEXT[] DEFAULT ARRAY['TypeScript', 'React', 'Node.js']::TEXT[],
  github_handle TEXT,
  linkedin_url TEXT,
  available_for_hackathons BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

-- 2. PROJECTS TABLE
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('AI & ML', 'Web Apps', 'Mobile & IoT', 'Open Source', 'Web3 / Crypto', 'Game Dev')),
  stage TEXT NOT NULL CHECK (stage IN ('Idea', 'Prototyping', 'In Development', 'Beta Launch', 'Hackathon')),
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  github_url TEXT,
  demo_url TEXT,
  stars_count INT DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

-- 3. PROJECT ROLES TABLE
CREATE TABLE IF NOT EXISTS public.project_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  open_slots INT NOT NULL DEFAULT 1 CHECK (open_slots > 0),
  filled_slots INT NOT NULL DEFAULT 0 CHECK (filled_slots >= 0),
  skills_needed TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

-- 4. APPLICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.project_roles(id) ON DELETE CASCADE,
  applicant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  CONSTRAINT unique_applicant_project UNIQUE (project_id, applicant_id)
);

-- 5. DEVELOPER CONNECTIONS TABLE
CREATE TABLE IF NOT EXISTS public.developer_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'connected', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  CONSTRAINT unique_developer_connection UNIQUE (sender_id, receiver_id),
  CONSTRAINT no_self_connection CHECK (sender_id != receiver_id)
);

-- 6. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('application_received', 'application_accepted', 'application_rejected', 'connection_received', 'connection_accepted', 'general')),
  link TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

-- ====================================================================
-- PERFORMANCE INDEXES
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_projects_author_id ON public.projects(author_id);
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_stage ON public.projects(stage);
CREATE INDEX IF NOT EXISTS idx_project_roles_project_id ON public.project_roles(project_id);
CREATE INDEX IF NOT EXISTS idx_applications_project_id ON public.applications(project_id);
CREATE INDEX IF NOT EXISTS idx_applications_applicant_id ON public.applications(applicant_id);
CREATE INDEX IF NOT EXISTS idx_connections_sender_id ON public.developer_connections(sender_id);
CREATE INDEX IF NOT EXISTS idx_connections_receiver_id ON public.developer_connections(receiver_id);
CREATE INDEX IF NOT EXISTS idx_connections_status ON public.developer_connections(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);

-- ====================================================================
-- AUTOMATED TRIGGERS
-- ====================================================================

-- 1. Trigger to automatically create a public.profiles record when auth.users is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    avatar_url,
    college,
    role_title
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NULL),
    COALESCE(NEW.raw_user_meta_data->>'college', 'University Student'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'Full-Stack Developer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. Trigger to notify project author when a new application is submitted
CREATE OR REPLACE FUNCTION public.handle_new_application()
RETURNS TRIGGER AS $$
DECLARE
  v_author_id UUID;
  v_project_title TEXT;
  v_applicant_name TEXT;
BEGIN
  SELECT author_id, title INTO v_author_id, v_project_title FROM public.projects WHERE id = NEW.project_id;
  SELECT full_name INTO v_applicant_name FROM public.profiles WHERE id = NEW.applicant_id;

  INSERT INTO public.notifications (
    user_id,
    title,
    message,
    type,
    link
  )
  VALUES (
    v_author_id,
    'New Application Received',
    v_applicant_name || ' applied to join ' || v_project_title,
    'application_received',
    '/dashboard/applications'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_application_created ON public.applications;
CREATE TRIGGER on_application_created
  AFTER INSERT ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_application();

-- 3. Trigger to notify applicant and update filled slots when application status is updated
CREATE OR REPLACE FUNCTION public.handle_application_status_update()
RETURNS TRIGGER AS $$
DECLARE
  v_project_title TEXT;
BEGIN
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;

  SELECT title INTO v_project_title FROM public.projects WHERE id = NEW.project_id;

  IF NEW.status = 'accepted' THEN
    -- Increment filled slots on the role
    UPDATE public.project_roles
    SET filled_slots = LEAST(open_slots, filled_slots + 1)
    WHERE id = NEW.role_id;

    -- Notify applicant
    INSERT INTO public.notifications (
      user_id,
      title,
      message,
      type,
      link
    )
    VALUES (
      NEW.applicant_id,
      'Application Accepted! 🎉',
      'Congratulations! You have been accepted to ' || v_project_title,
      'application_accepted',
      '/dashboard/applications'
    );
  ELSIF NEW.status = 'rejected' THEN
    -- Notify applicant
    INSERT INTO public.notifications (
      user_id,
      title,
      message,
      type,
      link
    )
    VALUES (
      NEW.applicant_id,
      'Application Update',
      'Your application to ' || v_project_title || ' was not selected at this time.',
      'application_rejected',
      '/dashboard/applications'
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_application_status_changed ON public.applications;
CREATE TRIGGER on_application_status_changed
  AFTER UPDATE OF status ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.handle_application_status_update();

-- 4. Trigger to notify receiver when a connection request is sent
CREATE OR REPLACE FUNCTION public.handle_new_connection()
RETURNS TRIGGER AS $$
DECLARE
  v_sender_name TEXT;
BEGIN
  SELECT full_name INTO v_sender_name FROM public.profiles WHERE id = NEW.sender_id;

  INSERT INTO public.notifications (
    user_id,
    title,
    message,
    type,
    link
  )
  VALUES (
    NEW.receiver_id,
    'New Connection Request',
    COALESCE(v_sender_name, 'A developer') || ' wants to connect with you.',
    'connection_received',
    '/dashboard/teammates'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_connection_created ON public.developer_connections;
CREATE TRIGGER on_connection_created
  AFTER INSERT ON public.developer_connections
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_connection();

-- 5. Trigger to notify sender when connection is accepted
CREATE OR REPLACE FUNCTION public.handle_connection_status_update()
RETURNS TRIGGER AS $$
DECLARE
  v_receiver_name TEXT;
BEGIN
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;

  IF NEW.status = 'connected' THEN
    SELECT full_name INTO v_receiver_name FROM public.profiles WHERE id = NEW.receiver_id;

    INSERT INTO public.notifications (
      user_id,
      title,
      message,
      type,
      link
    )
    VALUES (
      NEW.sender_id,
      'Connection Accepted! 🤝',
      COALESCE(v_receiver_name, 'A developer') || ' accepted your connection request.',
      'connection_accepted',
      '/dashboard/teammates/' || NEW.receiver_id::text
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_connection_status_changed ON public.developer_connections;
CREATE TRIGGER on_connection_status_changed
  AFTER UPDATE OF status ON public.developer_connections
  FOR EACH ROW EXECUTE FUNCTION public.handle_connection_status_update();

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.developer_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 1. PROFILES POLICIES
CREATE POLICY "Public profiles are viewable by anyone" 
  ON public.profiles FOR SELECT 
  USING (true);

CREATE POLICY "Users can update their own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id);

-- 2. PROJECTS POLICIES
CREATE POLICY "Projects are viewable by everyone" 
  ON public.projects FOR SELECT 
  USING (true);

CREATE POLICY "Authenticated users can create projects" 
  ON public.projects FOR INSERT 
  TO authenticated 
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their own projects" 
  ON public.projects FOR UPDATE 
  TO authenticated 
  USING (auth.uid() = author_id);

CREATE POLICY "Authors can delete their own projects" 
  ON public.projects FOR DELETE 
  TO authenticated 
  USING (auth.uid() = author_id);

-- 3. PROJECT ROLES POLICIES
CREATE POLICY "Project roles are viewable by everyone" 
  ON public.project_roles FOR SELECT 
  USING (true);

CREATE POLICY "Project authors can insert roles" 
  ON public.project_roles FOR INSERT 
  TO authenticated 
  WITH CHECK (
    auth.uid() IN (SELECT author_id FROM public.projects WHERE id = project_roles.project_id)
  );

CREATE POLICY "Project authors can update roles" 
  ON public.project_roles FOR UPDATE 
  TO authenticated 
  USING (
    auth.uid() IN (SELECT author_id FROM public.projects WHERE id = project_roles.project_id)
  );

CREATE POLICY "Project authors can delete roles" 
  ON public.project_roles FOR DELETE 
  TO authenticated 
  USING (
    auth.uid() IN (SELECT author_id FROM public.projects WHERE id = project_roles.project_id)
  );

-- 4. APPLICATIONS POLICIES
CREATE POLICY "Users can view applications they submitted or received for their projects" 
  ON public.applications FOR SELECT 
  TO authenticated 
  USING (
    auth.uid() = applicant_id 
    OR 
    auth.uid() IN (SELECT author_id FROM public.projects WHERE id = applications.project_id)
  );

CREATE POLICY "Users can submit applications" 
  ON public.applications FOR INSERT 
  TO authenticated 
  WITH CHECK (
    auth.uid() = applicant_id 
    AND 
    auth.uid() NOT IN (SELECT author_id FROM public.projects WHERE id = applications.project_id)
  );

CREATE POLICY "Project authors can update application status" 
  ON public.applications FOR UPDATE 
  TO authenticated 
  USING (
    auth.uid() IN (SELECT author_id FROM public.projects WHERE id = applications.project_id)
  );

-- 5. DEVELOPER CONNECTIONS POLICIES
CREATE POLICY "Users can view their connections" 
  ON public.developer_connections FOR SELECT 
  TO authenticated 
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Authenticated users can create connections" 
  ON public.developer_connections FOR INSERT 
  TO authenticated 
  WITH CHECK (auth.uid() = sender_id AND sender_id != receiver_id);

CREATE POLICY "Users can update their connections" 
  ON public.developer_connections FOR UPDATE 
  TO authenticated 
  USING (auth.uid() = receiver_id OR auth.uid() = sender_id);

CREATE POLICY "Users can delete their connections" 
  ON public.developer_connections FOR DELETE 
  TO authenticated 
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- 6. NOTIFICATIONS POLICIES
CREATE POLICY "Users can view their own notifications" 
  ON public.notifications FOR SELECT 
  TO authenticated 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" 
  ON public.notifications FOR UPDATE 
  TO authenticated 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notifications" 
  ON public.notifications FOR DELETE 
  TO authenticated 
  USING (auth.uid() = user_id);
