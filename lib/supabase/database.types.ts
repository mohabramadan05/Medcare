export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type PatientType = "baby" | "elder";
export type ProfileRole = "doctor" | "user";
export type DoctorAudience = "baby" | "elder" | "both";
export type AppointmentStatus = "upcoming" | "completed" | "cancelled";
export type ProductCategory =
  | "baby-monitors"
  | "nursery-essentials"
  | "safety-gear"
  | "baby-food"
  | "baby-needs"
  | "baby-med"
  | "elder-equipment";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          role: ProfileRole | null;
          doctor_specialization: string | null;
          doctor_audience: DoctorAudience | null;
          doctor_rating: number | null;
          doctor_years_experience: number | null;
          doctor_response_rate: number | null;
          doctor_bio: string | null;
          doctor_tags: string[] | null;
          doctor_availability_label: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          role?: ProfileRole | null;
          doctor_specialization?: string | null;
          doctor_audience?: DoctorAudience | null;
          doctor_rating?: number | null;
          doctor_years_experience?: number | null;
          doctor_response_rate?: number | null;
          doctor_bio?: string | null;
          doctor_tags?: string[] | null;
          doctor_availability_label?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          role?: ProfileRole | null;
          doctor_specialization?: string | null;
          doctor_audience?: DoctorAudience | null;
          doctor_rating?: number | null;
          doctor_years_experience?: number | null;
          doctor_response_rate?: number | null;
          doctor_bio?: string | null;
          doctor_tags?: string[] | null;
          doctor_availability_label?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          slug: string;
          category: ProductCategory;
          category_label: string;
          name: string;
          description: string;
          rating: number;
          reviews_count: number;
          price: number;
          icon_key: string;
          is_active: boolean;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          slug: string;
          category: ProductCategory;
          category_label: string;
          name: string;
          description: string;
          rating?: number;
          reviews_count?: number;
          price: number;
          icon_key: string;
          is_active?: boolean;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          slug?: string;
          category?: ProductCategory;
          category_label?: string;
          name?: string;
          description?: string;
          rating?: number;
          reviews_count?: number;
          price?: number;
          icon_key?: string;
          is_active?: boolean;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          quantity: number;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          quantity?: number;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          quantity?: number;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      babies: {
        Row: {
          id: string;
          patient_code: string | null;
          name: string | null;
          date_of_birth: string | null;
          gender: string | null;
          congenital_problems: string | null;
          weight_at_birth: number | null;
          length_at_birth: number | null;
          head_circumference: number | null;
          created_by: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          patient_code?: string | null;
          name?: string | null;
          date_of_birth?: string | null;
          gender?: string | null;
          congenital_problems?: string | null;
          weight_at_birth?: number | null;
          length_at_birth?: number | null;
          head_circumference?: number | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          patient_code?: string | null;
          name?: string | null;
          date_of_birth?: string | null;
          gender?: string | null;
          congenital_problems?: string | null;
          weight_at_birth?: number | null;
          length_at_birth?: number | null;
          head_circumference?: number | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      elders: {
        Row: {
          id: string;
          patient_code: string | null;
          full_name: string | null;
          age: number | null;
          date_of_birth: string | null;
          blood_type: string | null;
          phone_number: string | null;
          home_address: string | null;
          created_by: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          patient_code?: string | null;
          full_name?: string | null;
          age?: number | null;
          date_of_birth?: string | null;
          blood_type?: string | null;
          phone_number?: string | null;
          home_address?: string | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          patient_code?: string | null;
          full_name?: string | null;
          age?: number | null;
          date_of_birth?: string | null;
          blood_type?: string | null;
          phone_number?: string | null;
          home_address?: string | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      user_babies: {
        Row: {
          user_id: string;
          baby_id: string;
          created_at: string | null;
        };
        Insert: {
          user_id: string;
          baby_id: string;
          created_at?: string | null;
        };
        Update: {
          user_id?: string;
          baby_id?: string;
          created_at?: string | null;
        };
        Relationships: [];
      };
      user_elders: {
        Row: {
          user_id: string;
          elder_id: string;
          created_at: string | null;
        };
        Insert: {
          user_id: string;
          elder_id: string;
          created_at?: string | null;
        };
        Update: {
          user_id?: string;
          elder_id?: string;
          created_at?: string | null;
        };
        Relationships: [];
      };
      doctor_user_conversations: {
        Row: {
          id: string;
          doctor_id: string;
          user_id: string;
          created_at: string | null;
          updated_at: string | null;
          last_message_at: string | null;
        };
        Insert: {
          id?: string;
          doctor_id: string;
          user_id: string;
          created_at?: string | null;
          updated_at?: string | null;
          last_message_at?: string | null;
        };
        Update: {
          id?: string;
          doctor_id?: string;
          user_id?: string;
          created_at?: string | null;
          updated_at?: string | null;
          last_message_at?: string | null;
        };
        Relationships: [];
      };
      doctor_user_messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          body: string;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender_id: string;
          body: string;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          sender_id?: string;
          body?: string;
          created_at?: string | null;
        };
        Relationships: [];
      };
      appointments: {
        Row: {
          id: string;
          patient_type: PatientType | null;
          baby_id: string | null;
          elder_id: string | null;
          appointment_at: string | null;
          appointment_type: string | null;
          notes: string | null;
          status: AppointmentStatus | null;
          created_by: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          patient_type?: PatientType | null;
          baby_id?: string | null;
          elder_id?: string | null;
          appointment_at?: string | null;
          appointment_type?: string | null;
          notes?: string | null;
          status?: AppointmentStatus | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          patient_type?: PatientType | null;
          baby_id?: string | null;
          elder_id?: string | null;
          appointment_at?: string | null;
          appointment_type?: string | null;
          notes?: string | null;
          status?: AppointmentStatus | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      baby_parents: {
        Row: {
          baby_id: string;
          mother_name: string | null;
          mother_email: string | null;
          mother_phone: string | null;
          mother_relationship: string | null;
          father_name: string | null;
          father_email: string | null;
          father_phone: string | null;
          father_relationship: string | null;
          updated_by: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          baby_id: string;
          mother_name?: string | null;
          mother_email?: string | null;
          mother_phone?: string | null;
          mother_relationship?: string | null;
          father_name?: string | null;
          father_email?: string | null;
          father_phone?: string | null;
          father_relationship?: string | null;
          updated_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          baby_id?: string;
          mother_name?: string | null;
          mother_email?: string | null;
          mother_phone?: string | null;
          mother_relationship?: string | null;
          father_name?: string | null;
          father_email?: string | null;
          father_phone?: string | null;
          father_relationship?: string | null;
          updated_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      baby_growth: {
        Row: {
          id: string;
          baby_id: string;
          record_date: string | null;
          weight_kg: number | null;
          length_cm: number | null;
          created_by: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          baby_id: string;
          record_date?: string | null;
          weight_kg?: number | null;
          length_cm?: number | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          baby_id?: string;
          record_date?: string | null;
          weight_kg?: number | null;
          length_cm?: number | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      baby_vaccinations: {
        Row: {
          id: string;
          baby_id: string;
          vaccine_name: string | null;
          vaccine_date: string | null;
          due_date: string | null;
          dose: string | null;
          status: string | null;
          notes: string | null;
          created_by: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          baby_id: string;
          vaccine_name?: string | null;
          vaccine_date?: string | null;
          due_date?: string | null;
          dose?: string | null;
          status?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          baby_id?: string;
          vaccine_name?: string | null;
          vaccine_date?: string | null;
          due_date?: string | null;
          dose?: string | null;
          status?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      baby_routine: {
        Row: {
          id: string;
          baby_id: string;
          activity_time: string | null;
          activity_type: string | null;
          details: string | null;
          created_by: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          baby_id: string;
          activity_time?: string | null;
          activity_type?: string | null;
          details?: string | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          baby_id?: string;
          activity_time?: string | null;
          activity_type?: string | null;
          details?: string | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      baby_alerts: {
        Row: {
          id: string;
          baby_id: string;
          alert_time: string | null;
          detected_object: string | null;
          photo_path: string | null;
          created_by: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          baby_id: string;
          alert_time?: string | null;
          detected_object?: string | null;
          photo_path?: string | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          baby_id?: string;
          alert_time?: string | null;
          detected_object?: string | null;
          photo_path?: string | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      elder_medical_info: {
        Row: {
          elder_id: string;
          general_health_condition: string | null;
          medical_notes: string | null;
          updated_by: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          elder_id: string;
          general_health_condition?: string | null;
          medical_notes?: string | null;
          updated_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          elder_id?: string;
          general_health_condition?: string | null;
          medical_notes?: string | null;
          updated_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      elder_vitals: {
        Row: {
          id: string;
          elder_id: string;
          measured_at: string | null;
          blood_pressure_systolic: number | null;
          blood_pressure_diastolic: number | null;
          heart_rate: number | null;
          temperature_c: number | null;
          blood_sugar_mgdl: number | null;
          oxygen_saturation_percent: number | null;
          weight_kg: number | null;
          notes: string | null;
          created_by: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          elder_id: string;
          measured_at?: string | null;
          blood_pressure_systolic?: number | null;
          blood_pressure_diastolic?: number | null;
          heart_rate?: number | null;
          temperature_c?: number | null;
          blood_sugar_mgdl?: number | null;
          oxygen_saturation_percent?: number | null;
          weight_kg?: number | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          elder_id?: string;
          measured_at?: string | null;
          blood_pressure_systolic?: number | null;
          blood_pressure_diastolic?: number | null;
          heart_rate?: number | null;
          temperature_c?: number | null;
          blood_sugar_mgdl?: number | null;
          oxygen_saturation_percent?: number | null;
          weight_kg?: number | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      elder_health_records: {
        Row: {
          id: string;
          elder_id: string;
          record_type: string | null;
          name: string | null;
          record_date: string | null;
          severity: string | null;
          status: string | null;
          notes: string | null;
          created_by: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          elder_id: string;
          record_type?: string | null;
          name?: string | null;
          record_date?: string | null;
          severity?: string | null;
          status?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          elder_id?: string;
          record_type?: string | null;
          name?: string | null;
          record_date?: string | null;
          severity?: string | null;
          status?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      elder_medications: {
        Row: {
          id: string;
          elder_id: string;
          medicine_name: string | null;
          dosage: string | null;
          frequency: string | null;
          time_of_day: string | null;
          duration: string | null;
          instructions: string | null;
          created_by: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          elder_id: string;
          medicine_name?: string | null;
          dosage?: string | null;
          frequency?: string | null;
          time_of_day?: string | null;
          duration?: string | null;
          instructions?: string | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          elder_id?: string;
          medicine_name?: string | null;
          dosage?: string | null;
          frequency?: string | null;
          time_of_day?: string | null;
          duration?: string | null;
          instructions?: string | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      elder_alerts: {
        Row: {
          id: string;
          elder_id: string;
          alert_time: string | null;
          detected_object: string | null;
          photo_path: string | null;
          created_by: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          elder_id: string;
          alert_time?: string | null;
          detected_object?: string | null;
          photo_path?: string | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          elder_id?: string;
          alert_time?: string | null;
          detected_object?: string | null;
          photo_path?: string | null;
          created_by?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      elder_safety_info: {
        Row: {
          elder_id: string;
          primary_contact_name: string | null;
          primary_contact_phone: string | null;
          primary_contact_relationship: string | null;
          secondary_contact_name: string | null;
          secondary_contact_phone: string | null;
          secondary_contact_relationship: string | null;
          additional_safety_info: string | null;
          updated_by: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          elder_id: string;
          primary_contact_name?: string | null;
          primary_contact_phone?: string | null;
          primary_contact_relationship?: string | null;
          secondary_contact_name?: string | null;
          secondary_contact_phone?: string | null;
          secondary_contact_relationship?: string | null;
          additional_safety_info?: string | null;
          updated_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          elder_id?: string;
          primary_contact_name?: string | null;
          primary_contact_phone?: string | null;
          primary_contact_relationship?: string | null;
          secondary_contact_name?: string | null;
          secondary_contact_phone?: string | null;
          secondary_contact_relationship?: string | null;
          additional_safety_info?: string | null;
          updated_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      link_baby_by_code: {
        Args: { code: string };
        Returns: Json;
      };
      link_elder_by_code: {
        Args: { code: string };
        Returns: Json;
      };
      can_access_baby: {
        Args: { target_baby_id: string };
        Returns: boolean;
      };
      can_access_elder: {
        Args: { target_elder_id: string };
        Returns: boolean;
      };
      can_access_doctor_user_conversation: {
        Args: { target_conversation_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      role: ProfileRole;
      appointment_status: AppointmentStatus;
      product_category: ProductCategory;
    };
    CompositeTypes: Record<string, never>;
  };
};
