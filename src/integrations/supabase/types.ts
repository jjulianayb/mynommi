export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      aceites: {
        Row: {
          alvo: string
          documento: string
          id: string
          quando: string
          user_id: string
          versao: string
        }
        Insert: {
          alvo?: string
          documento: string
          id?: string
          quando?: string
          user_id: string
          versao: string
        }
        Update: {
          alvo?: string
          documento?: string
          id?: string
          quando?: string
          user_id?: string
          versao?: string
        }
        Relationships: []
      }
      acessos: {
        Row: {
          dia: string
          user_id: string
        }
        Insert: {
          dia?: string
          user_id: string
        }
        Update: {
          dia?: string
          user_id?: string
        }
        Relationships: []
      }
      assuntos_do_pippo: {
        Row: {
          id: number
          texto: string
          tipo: string
          usado_em: string | null
        }
        Insert: {
          id?: number
          texto: string
          tipo: string
          usado_em?: string | null
        }
        Update: {
          id?: number
          texto?: string
          tipo?: string
          usado_em?: string | null
        }
        Relationships: []
      }
      attendances: {
        Row: {
          confirmed_at: string | null
          confirmed_by: string | null
          declared_at: string
          rewarded: boolean
          teia_id: number
          user_id: string
        }
        Insert: {
          confirmed_at?: string | null
          confirmed_by?: string | null
          declared_at?: string
          rewarded?: boolean
          teia_id: number
          user_id: string
        }
        Update: {
          confirmed_at?: string | null
          confirmed_by?: string | null
          declared_at?: string
          rewarded?: boolean
          teia_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendances_teia_id_fkey"
            columns: ["teia_id"]
            isOneToOne: false
            referencedRelation: "teias"
            referencedColumns: ["id"]
          },
        ]
      }
      blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: []
      }
      businesses: {
        Row: {
          active: boolean
          area: string
          capacity: string
          created_at: string
          hours: string
          id: string
          interests: string[]
          kind: string
          name: string
          note: string
          offer: string
          owner_id: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          area?: string
          capacity?: string
          created_at?: string
          hours?: string
          id?: string
          interests?: string[]
          kind?: string
          name: string
          note?: string
          offer?: string
          owner_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          area?: string
          capacity?: string
          created_at?: string
          hours?: string
          id?: string
          interests?: string[]
          kind?: string
          name?: string
          note?: string
          offer?: string
          owner_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      connections: {
        Row: {
          accepted_at: string | null
          addressee_id: string
          created_at: string
          id: string
          requester_id: string
          status: string
        }
        Insert: {
          accepted_at?: string | null
          addressee_id: string
          created_at?: string
          id?: string
          requester_id: string
          status?: string
        }
        Update: {
          accepted_at?: string | null
          addressee_id?: string
          created_at?: string
          id?: string
          requester_id?: string
          status?: string
        }
        Relationships: []
      }
      credit_accounts: {
        Row: {
          balance: number
          boost_until: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          boost_until?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          boost_until?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      credit_ledger: {
        Row: {
          actor_id: string | null
          amount: number
          created_at: string
          expira_em: string | null
          id: string
          reason: string
          user_id: string
        }
        Insert: {
          actor_id?: string | null
          amount: number
          created_at?: string
          expira_em?: string | null
          id?: string
          reason: string
          user_id: string
        }
        Update: {
          actor_id?: string | null
          amount?: number
          created_at?: string
          expira_em?: string | null
          id?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      credit_purchases: {
        Row: {
          amount_total: number | null
          created_at: string
          credits: number
          currency: string | null
          environment: string
          id: string
          price_id: string
          stripe_session_id: string
          user_id: string
        }
        Insert: {
          amount_total?: number | null
          created_at?: string
          credits: number
          currency?: string | null
          environment?: string
          id?: string
          price_id: string
          stripe_session_id: string
          user_id: string
        }
        Update: {
          amount_total?: number | null
          created_at?: string
          credits?: number
          currency?: string | null
          environment?: string
          id?: string
          price_id?: string
          stripe_session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      curtidas: {
        Row: {
          created_at: string
          de: string
          para: string
          resposta: string
        }
        Insert: {
          created_at?: string
          de: string
          para: string
          resposta: string
        }
        Update: {
          created_at?: string
          de?: string
          para?: string
          resposta?: string
        }
        Relationships: []
      }
      direct_messages: {
        Row: {
          body: string | null
          created_at: string
          id: string
          read_at: string | null
          recipient_id: string
          sender_id: string
          sticker: number | null
          sticker_legenda: string | null
          sticker_path: string | null
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          read_at?: string | null
          recipient_id: string
          sender_id: string
          sticker?: number | null
          sticker_legenda?: string | null
          sticker_path?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          read_at?: string | null
          recipient_id?: string
          sender_id?: string
          sticker?: number | null
          sticker_legenda?: string | null
          sticker_path?: string | null
        }
        Relationships: []
      }
      embaixadoras: {
        Row: {
          desde: string
          numero: number
          user_id: string
        }
        Insert: {
          desde?: string
          numero: number
          user_id: string
        }
        Update: {
          desde?: string
          numero?: number
          user_id?: string
        }
        Relationships: []
      }
      follows: {
        Row: {
          created_at: string
          followed_id: string
          follower_id: string
        }
        Insert: {
          created_at?: string
          followed_id: string
          follower_id: string
        }
        Update: {
          created_at?: string
          followed_id?: string
          follower_id?: string
        }
        Relationships: []
      }
      invite_boosts: {
        Row: {
          created_at: string
          id: string
          invite_ref: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          invite_ref: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invite_ref?: string
          user_id?: string
        }
        Relationships: []
      }
      invites: {
        Row: {
          code: string
          created_at: string
          owner_id: string
          premiado_em: string | null
          used_at: string | null
          used_by: string | null
        }
        Insert: {
          code: string
          created_at?: string
          owner_id: string
          premiado_em?: string | null
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          owner_id?: string
          premiado_em?: string | null
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: []
      }
      lembrancas: {
        Row: {
          created_at: string
          id: string
          legenda: string
          path: string
          teia_id: number
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          legenda?: string
          path?: string
          teia_id: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          legenda?: string
          path?: string
          teia_id?: number
          user_id?: string
        }
        Relationships: []
      }
      meetup_ideas: {
        Row: {
          bonus: string
          business_id: string
          created_at: string
          description: string
          id: string
          owner_id: string
          points: number
          status: string
          teia_size: string
          title: string
          welcoming: string
          when_text: string
        }
        Insert: {
          bonus?: string
          business_id: string
          created_at?: string
          description?: string
          id?: string
          owner_id: string
          points?: number
          status?: string
          teia_size?: string
          title: string
          welcoming?: string
          when_text?: string
        }
        Update: {
          bonus?: string
          business_id?: string
          created_at?: string
          description?: string
          id?: string
          owner_id?: string
          points?: number
          status?: string
          teia_size?: string
          title?: string
          welcoming?: string
          when_text?: string
        }
        Relationships: [
          {
            foreignKeyName: "meetup_ideas_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      meus_lugares: {
        Row: {
          area: string
          cidade: string
          lat: number | null
          lng: number | null
          nome: string
          ultima_vez: string
          user_id: string
          vezes: number
        }
        Insert: {
          area?: string
          cidade?: string
          lat?: number | null
          lng?: number | null
          nome: string
          ultima_vez?: string
          user_id: string
          vezes?: number
        }
        Update: {
          area?: string
          cidade?: string
          lat?: number | null
          lng?: number | null
          nome?: string
          ultima_vez?: string
          user_id?: string
          vezes?: number
        }
        Relationships: []
      }
      notifications: {
        Row: {
          actor_id: string | null
          body: string
          created_at: string
          id: string
          kind: string
          post_id: string | null
          read_at: string | null
          teia_id: number | null
          user_id: string
        }
        Insert: {
          actor_id?: string | null
          body?: string
          created_at?: string
          id?: string
          kind: string
          post_id?: string | null
          read_at?: string | null
          teia_id?: number | null
          user_id: string
        }
        Update: {
          actor_id?: string | null
          body?: string
          created_at?: string
          id?: string
          kind?: string
          post_id?: string | null
          read_at?: string | null
          teia_id?: number | null
          user_id?: string
        }
        Relationships: []
      }
      pedidos_de_tribo: {
        Row: {
          created_at: string
          recado: string
          status: string
          teia_id: number
          user_id: string
        }
        Insert: {
          created_at?: string
          recado?: string
          status?: string
          teia_id: number
          user_id: string
        }
        Update: {
          created_at?: string
          recado?: string
          status?: string
          teia_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pedidos_de_tribo_teia_id_fkey"
            columns: ["teia_id"]
            isOneToOne: false
            referencedRelation: "teias"
            referencedColumns: ["id"]
          },
        ]
      }
      perfil_visto: {
        Row: {
          dia: string
          user_id: string
          visto_id: string
        }
        Insert: {
          dia?: string
          user_id: string
          visto_id: string
        }
        Update: {
          dia?: string
          user_id?: string
          visto_id?: string
        }
        Relationships: []
      }
      post_comments: {
        Row: {
          author: string
          author_id: string
          body: string
          created_at: string
          id: string
          post_id: string
        }
        Insert: {
          author?: string
          author_id: string
          body: string
          created_at?: string
          id?: string
          post_id: string
        }
        Update: {
          author?: string
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_media: {
        Row: {
          id: string
          kind: string
          path: string
          position: number
          post_id: string
        }
        Insert: {
          id?: string
          kind: string
          path: string
          position?: number
          post_id: string
        }
        Update: {
          id?: string
          kind?: string
          path?: string
          position?: number
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_media_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_reactions: {
        Row: {
          created_at: string
          kind: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          kind?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          kind?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          anonymous: boolean
          author_id: string
          body: string
          created_at: string
          editado_em: string | null
          expires_at: string | null
          id: string
          location: string
          secret: boolean
          status: string
          teia_id: number | null
        }
        Insert: {
          anonymous?: boolean
          author_id: string
          body: string
          created_at?: string
          editado_em?: string | null
          expires_at?: string | null
          id?: string
          location?: string
          secret?: boolean
          status?: string
          teia_id?: number | null
        }
        Update: {
          anonymous?: boolean
          author_id?: string
          body?: string
          created_at?: string
          editado_em?: string | null
          expires_at?: string | null
          id?: string
          location?: string
          secret?: boolean
          status?: string
          teia_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_teia_id_fkey"
            columns: ["teia_id"]
            isOneToOne: false
            referencedRelation: "teias"
            referencedColumns: ["id"]
          },
        ]
      }
      pro_concedido: {
        Row: {
          concedido_em: string
          motivo: string
          user_id: string
        }
        Insert: {
          concedido_em?: string
          motivo?: string
          user_id: string
        }
        Update: {
          concedido_em?: string
          motivo?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          about: string
          apresentacao: string
          avatar_figura: string
          avatar_url: string
          avatar_x: number
          avatar_y: number
          background_path: string
          celular: string
          city: string
          cover_path: string
          cover_x: number
          cover_y: number
          created_at: string
          estado: string
          estado_civil: string
          goals: string[]
          id: string
          instagram: string
          interests: string[]
          is_business: boolean
          is_test: boolean
          looking_for: string
          mostrar_cidade: boolean
          mostrar_estado_civil: boolean
          mostrar_idade: boolean
          mostrar_online: boolean
          nao_topa: string
          nascimento: string | null
          nickname: string
          person_verified: boolean
          places: string[]
          procurando: string[]
          profile_mode: string
          show_counts: boolean
          topa: string
          updated_at: string
          video_path: string
          visibility: Json
          visto_em: string | null
          wall_approval: boolean
        }
        Insert: {
          about?: string
          apresentacao?: string
          avatar_figura?: string
          avatar_url?: string
          avatar_x?: number
          avatar_y?: number
          background_path?: string
          celular?: string
          city?: string
          cover_path?: string
          cover_x?: number
          cover_y?: number
          created_at?: string
          estado?: string
          estado_civil?: string
          goals?: string[]
          id: string
          instagram?: string
          interests?: string[]
          is_business?: boolean
          is_test?: boolean
          looking_for?: string
          mostrar_cidade?: boolean
          mostrar_estado_civil?: boolean
          mostrar_idade?: boolean
          mostrar_online?: boolean
          nao_topa?: string
          nascimento?: string | null
          nickname?: string
          person_verified?: boolean
          places?: string[]
          procurando?: string[]
          profile_mode?: string
          show_counts?: boolean
          topa?: string
          updated_at?: string
          video_path?: string
          visibility?: Json
          visto_em?: string | null
          wall_approval?: boolean
        }
        Update: {
          about?: string
          apresentacao?: string
          avatar_figura?: string
          avatar_url?: string
          avatar_x?: number
          avatar_y?: number
          background_path?: string
          celular?: string
          city?: string
          cover_path?: string
          cover_x?: number
          cover_y?: number
          created_at?: string
          estado?: string
          estado_civil?: string
          goals?: string[]
          id?: string
          instagram?: string
          interests?: string[]
          is_business?: boolean
          is_test?: boolean
          looking_for?: string
          mostrar_cidade?: boolean
          mostrar_estado_civil?: boolean
          mostrar_idade?: boolean
          mostrar_online?: boolean
          nao_topa?: string
          nascimento?: string | null
          nickname?: string
          person_verified?: boolean
          places?: string[]
          procurando?: string[]
          profile_mode?: string
          show_counts?: boolean
          topa?: string
          updated_at?: string
          video_path?: string
          visibility?: Json
          visto_em?: string | null
          wall_approval?: boolean
        }
        Relationships: []
      }
      push_config: {
        Row: {
          chave: string
          valor: string
        }
        Insert: {
          chave: string
          valor: string
        }
        Update: {
          chave?: string
          valor?: string
        }
        Relationships: []
      }
      push_envios: {
        Row: {
          created_at: string
          endpoint: string | null
          erro: string | null
          id: number
          status: number | null
          user_id: string
        }
        Insert: {
          created_at?: string
          endpoint?: string | null
          erro?: string | null
          id?: never
          status?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          endpoint?: string | null
          erro?: string | null
          id?: never
          status?: number | null
          user_id?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          last_seen_at: string
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          last_seen_at?: string
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_seen_at?: string
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      radar_presence: {
        Row: {
          activity: string
          area: string
          city: string
          lat: number | null
          lng: number | null
          place_name: string
          until: string
          updated_at: string
          user_id: string
        }
        Insert: {
          activity: string
          area?: string
          city?: string
          lat?: number | null
          lng?: number | null
          place_name: string
          until: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activity?: string
          area?: string
          city?: string
          lat?: number | null
          lng?: number | null
          place_name?: string
          until?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reacoes_de_mensagem: {
        Row: {
          created_at: string
          mensagem_conversa: string | null
          mensagem_tribo: string | null
          tipo: string
          user_id: string
        }
        Insert: {
          created_at?: string
          mensagem_conversa?: string | null
          mensagem_tribo?: string | null
          tipo?: string
          user_id: string
        }
        Update: {
          created_at?: string
          mensagem_conversa?: string | null
          mensagem_tribo?: string | null
          tipo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reacoes_de_mensagem_mensagem_conversa_fkey"
            columns: ["mensagem_conversa"]
            isOneToOne: false
            referencedRelation: "direct_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reacoes_de_mensagem_mensagem_tribo_fkey"
            columns: ["mensagem_tribo"]
            isOneToOne: false
            referencedRelation: "teia_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          id: string
          note: string
          reason: string
          reporter_id: string
          status: string
          target_teia: number | null
          target_user: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          note?: string
          reason: string
          reporter_id: string
          status?: string
          target_teia?: number | null
          target_user?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          note?: string
          reason?: string
          reporter_id?: string
          status?: string
          target_teia?: number | null
          target_user?: string | null
        }
        Relationships: []
      }
      saved_stickers: {
        Row: {
          caption: string
          favorite: boolean
          id: string
          path: string | null
          source: string
          sticker_id: number | null
          tags: string[]
          used_at: string
          user_id: string
        }
        Insert: {
          caption?: string
          favorite?: boolean
          id?: string
          path?: string | null
          source: string
          sticker_id?: number | null
          tags?: string[]
          used_at?: string
          user_id: string
        }
        Update: {
          caption?: string
          favorite?: boolean
          id?: string
          path?: string | null
          source?: string
          sticker_id?: number | null
          tags?: string[]
          used_at?: string
          user_id?: string
        }
        Relationships: []
      }
      selos: {
        Row: {
          created_at: string
          de: string
          dono: string
          selo: string
        }
        Insert: {
          created_at?: string
          de: string
          dono: string
          selo: string
        }
        Update: {
          created_at?: string
          de?: string
          dono?: string
          selo?: string
        }
        Relationships: []
      }
      star_accounts: {
        Row: {
          balance: number
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      star_ledger: {
        Row: {
          amount: number
          created_at: string
          id: string
          reason: string
          teia_id: number | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          reason: string
          teia_id?: number | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          reason?: string
          teia_id?: number | null
          user_id?: string
        }
        Relationships: []
      }
      stories: {
        Row: {
          audience: string
          author_id: string
          caption: string
          created_at: string
          expires_at: string
          id: string
          kind: string
          path: string
        }
        Insert: {
          audience?: string
          author_id: string
          caption?: string
          created_at?: string
          expires_at?: string
          id?: string
          kind: string
          path: string
        }
        Update: {
          audience?: string
          author_id?: string
          caption?: string
          created_at?: string
          expires_at?: string
          id?: string
          kind?: string
          path?: string
        }
        Relationships: []
      }
      story_views: {
        Row: {
          seen_at: string
          story_id: string
          viewer_id: string
        }
        Insert: {
          seen_at?: string
          story_id: string
          viewer_id: string
        }
        Update: {
          seen_at?: string
          story_id?: string
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_views_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      teia_members: {
        Row: {
          joined_at: string
          nickname: string
          teia_key: string
          user_id: string
        }
        Insert: {
          joined_at?: string
          nickname?: string
          teia_key: string
          user_id: string
        }
        Update: {
          joined_at?: string
          nickname?: string
          teia_key?: string
          user_id?: string
        }
        Relationships: []
      }
      teia_messages: {
        Row: {
          author: string
          body: string | null
          created_at: string
          editado_em: string | null
          id: string
          sender_id: string
          sticker: number | null
          sticker_legenda: string | null
          sticker_path: string | null
          teia_key: string
        }
        Insert: {
          author?: string
          body?: string | null
          created_at?: string
          editado_em?: string | null
          id?: string
          sender_id: string
          sticker?: number | null
          sticker_legenda?: string | null
          sticker_path?: string | null
          teia_key: string
        }
        Update: {
          author?: string
          body?: string | null
          created_at?: string
          editado_em?: string | null
          id?: string
          sender_id?: string
          sticker?: number | null
          sticker_legenda?: string | null
          sticker_path?: string | null
          teia_key?: string
        }
        Relationships: []
      }
      teia_removals: {
        Row: {
          created_at: string
          reason: string
          removed_by: string
          teia_id: number
          user_id: string
        }
        Insert: {
          created_at?: string
          reason?: string
          removed_by: string
          teia_id: number
          user_id: string
        }
        Update: {
          created_at?: string
          reason?: string
          removed_by?: string
          teia_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teia_removals_teia_id_fkey"
            columns: ["teia_id"]
            isOneToOne: false
            referencedRelation: "teias"
            referencedColumns: ["id"]
          },
        ]
      }
      teia_rsvps: {
        Row: {
          created_at: string
          teia_id: number
          user_id: string
        }
        Insert: {
          created_at?: string
          teia_id: number
          user_id: string
        }
        Update: {
          created_at?: string
          teia_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teia_rsvps_teia_id_fkey"
            columns: ["teia_id"]
            isOneToOne: false
            referencedRelation: "teias"
            referencedColumns: ["id"]
          },
        ]
      }
      teias: {
        Row: {
          about: string
          audience: string
          background_path: string
          capacity: number | null
          category: string | null
          city: string
          cover_path: string
          cover_x: number
          cover_y: number
          created_at: string
          created_by: string
          creator_nickname: string
          entrada: string
          figurinha: string
          goal: number | null
          id: number
          is_test: boolean
          kind: string
          link_publico: boolean
          missao: string
          mode: string
          name: string
          official: boolean
          place: string
          rule: string
          sensivel: boolean
          starts_at: string | null
          tribo_id: number | null
          valores: string
          visao: string
          when_text: string
          who_posts: string
          who_roles: string
        }
        Insert: {
          about?: string
          audience?: string
          background_path?: string
          capacity?: number | null
          category?: string | null
          city?: string
          cover_path?: string
          cover_x?: number
          cover_y?: number
          created_at?: string
          created_by: string
          creator_nickname?: string
          entrada?: string
          figurinha?: string
          goal?: number | null
          id?: never
          is_test?: boolean
          kind?: string
          link_publico?: boolean
          missao?: string
          mode?: string
          name: string
          official?: boolean
          place?: string
          rule?: string
          sensivel?: boolean
          starts_at?: string | null
          tribo_id?: number | null
          valores?: string
          visao?: string
          when_text?: string
          who_posts?: string
          who_roles?: string
        }
        Update: {
          about?: string
          audience?: string
          background_path?: string
          capacity?: number | null
          category?: string | null
          city?: string
          cover_path?: string
          cover_x?: number
          cover_y?: number
          created_at?: string
          created_by?: string
          creator_nickname?: string
          entrada?: string
          figurinha?: string
          goal?: number | null
          id?: never
          is_test?: boolean
          kind?: string
          link_publico?: boolean
          missao?: string
          mode?: string
          name?: string
          official?: boolean
          place?: string
          rule?: string
          sensivel?: boolean
          starts_at?: string | null
          tribo_id?: number | null
          valores?: string
          visao?: string
          when_text?: string
          who_posts?: string
          who_roles?: string
        }
        Relationships: [
          {
            foreignKeyName: "teias_tribo_id_fkey"
            columns: ["tribo_id"]
            isOneToOne: false
            referencedRelation: "teias"
            referencedColumns: ["id"]
          },
        ]
      }
      tribo_vista: {
        Row: {
          teia_key: string
          user_id: string
          visto_em: string
        }
        Insert: {
          teia_key: string
          user_id: string
          visto_em?: string
        }
        Update: {
          teia_key?: string
          user_id?: string
          visto_em?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      videos_amigos: {
        Row: {
          created_at: string
          de: string
          dono: string
          id: string
          path: string
          status: string
        }
        Insert: {
          created_at?: string
          de: string
          dono: string
          id?: string
          path: string
          status?: string
        }
        Update: {
          created_at?: string
          de?: string
          dono?: string
          id?: string
          path?: string
          status?: string
        }
        Relationships: []
      }
      wall_items: {
        Row: {
          author: string
          author_id: string
          body: string | null
          created_at: string
          id: string
          status: string
          sticker: number | null
          target_id: string
        }
        Insert: {
          author?: string
          author_id: string
          body?: string | null
          created_at?: string
          id?: string
          status?: string
          sticker?: number | null
          target_id: string
        }
        Update: {
          author?: string
          author_id?: string
          body?: string | null
          created_at?: string
          id?: string
          status?: string
          sticker?: number | null
          target_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      acessos_por_dia: {
        Args: never
        Returns: {
          dia: string
          quantas: number
        }[]
      }
      admin_adjust_credits: {
        Args: { _amount: number; _reason: string; _user_id: string }
        Returns: number
      }
      apagar_minha_conta: { Args: never; Returns: undefined }
      aponta_para_alguem: { Args: { _t: string }; Returns: boolean }
      avisar: {
        Args: {
          _actor: string
          _body: string
          _kind: string
          _post: string
          _teia: number
          _user: string
        }
        Returns: undefined
      }
      avisos_nao_lidos: { Args: never; Returns: number }
      can_view_post: { Args: { _post: string }; Returns: boolean }
      can_view_story: {
        Args: { _audience: string; _author: string }
        Returns: boolean
      }
      confirmar_presenca: {
        Args: { _quem: string; _teia: number }
        Returns: string
      }
      consenti_na_tribo: { Args: { _teia: number }; Returns: boolean }
      convites_que_vingaram: { Args: { _quem?: string }; Returns: number }
      creditar_estrela: {
        Args: { _amount: number; _reason: string; _teia: number; _user: string }
        Returns: undefined
      }
      e_embaixadora: { Args: { _quem: string }; Returns: boolean }
      esta_online: {
        Args: { _quer: boolean; _visto: string }
        Returns: boolean
      }
      estive_no_role: {
        Args: { _teia: number; _user: string }
        Returns: boolean
      }
      fila_de_moderacao: {
        Args: { _status?: string }
        Returns: {
          created_at: string
          denuncias_contra: number
          id: string
          note: string
          reason: string
          reporter: string
          reporter_id: string
          status: string
          target_nome: string
          target_teia: number
          target_user: string
          teia_nome: string
        }[]
      }
      gastar_figurinha: { Args: never; Returns: boolean }
      gente_na_nommi: { Args: never; Returns: number }
      grant_purchased_credits: {
        Args: {
          _amount: number
          _credits: number
          _currency: string
          _env: string
          _price_id: string
          _session_id: string
          _user_id: string
        }
        Returns: boolean
      }
      guardar_lembranca: {
        Args: { _legenda: string; _path: string; _teia: number }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      intervalo_do_pippo: { Args: never; Returns: string }
      is_blocked_between: { Args: { _a: string; _b: string }; Returns: boolean }
      is_teia_creator: {
        Args: { _teia: number; _user: string }
        Returns: boolean
      }
      is_teia_member: {
        Args: { _teia: string; _user: string }
        Returns: boolean
      }
      limpar_radar_vencido: { Args: never; Returns: undefined }
      list_teias: {
        Args: { _creator?: string; _id?: number }
        Returns: {
          about: string
          audience: string
          capacity: number
          category: string
          city: string
          cover_path: string
          created_at: string
          creator_nickname: string
          entrada: string
          figurinha: string
          going_count: number
          i_am_creator: boolean
          i_am_embaixadora: boolean
          i_am_going: boolean
          i_am_member: boolean
          i_can_post: boolean
          i_can_role: boolean
          id: number
          ja_consenti: boolean
          kind: string
          link_publico: boolean
          member_count: number
          meu_pedido: string
          missao: string
          mode: string
          name: string
          official: boolean
          pedidos_abertos: number
          place: string
          rule: string
          sensivel: boolean
          starts_at: string
          tribo_id: number
          valores: string
          visao: string
          when_text: string
          who_posts: string
          who_roles: string
        }[]
      }
      lugares_da_cidade: {
        Args: { _cidade: string; _limite?: number }
        Returns: {
          cidade: string
          nome: string
          quantos: number
        }[]
      }
      marcar_tribo_vista: { Args: { _teia: string }; Returns: undefined }
      meu_titulo: {
        Args: never
        Returns: {
          embaixadora: boolean
          numero: number
          premium: boolean
          vingaram: number
        }[]
      }
      meus_dados: { Args: never; Returns: Json }
      meus_lugares_de_sempre: {
        Args: { _limite?: number }
        Returns: {
          area: string
          cidade: string
          nome: string
          vezes: number
        }[]
      }
      meus_roles_vividos: {
        Args: never
        Returns: {
          cidade: string
          com_quem: string
          foto: string
          guardada: boolean
          legenda: string
          nome: string
          quando: string
          teia_id: number
        }[]
      }
      minhas_conversas: {
        Args: never
        Returns: {
          avatar_url: string
          nao_lidas: number
          nickname: string
          outro_id: string
          tribos_juntas: number
          ultima: string
          ultima_em: string
          ultima_minha: boolean
          ultima_sticker: number
        }[]
      }
      minhas_estrelas: {
        Args: never
        Returns: {
          ganhas_semana: number
          presencas: number
          saldo: number
        }[]
      }
      minhas_tribos: {
        Args: never
        Returns: {
          cover_path: string
          id: number
          membros: number
          nao_lidas: number
          nome: string
          ultima_em: string
          ultima_fala: string
          ultimo_autor: string
        }[]
      }
      moderar_post: {
        Args: { _post: string; _remover: boolean }
        Returns: boolean
      }
      nao_lidas: { Args: never; Returns: number }
      pagina_pessoal: {
        Args: { _user: string }
        Returns: {
          about: string
          avatar_figura: string
          avatar_url: string
          avatar_x: number
          avatar_y: number
          background_path: string
          celular: string
          city: string
          cover_path: string
          cover_x: number
          cover_y: number
          desde: string
          estado: string
          estado_civil: string
          id: string
          idade: number
          instagram: string
          interests: string[]
          looking_for: string
          mostrar_cidade: boolean
          mostrar_estado_civil: boolean
          mostrar_idade: boolean
          mostrar_online: boolean
          nickname: string
          person_verified: boolean
          places: string[]
          procurando: string[]
          profile_mode: string
          tribos_em_comum: string[]
        }[]
      }
      painel_de_numeros: {
        Args: never
        Returns: {
          amizades: number
          amizades_semana: number
          ativos_mes: number
          ativos_semana: number
          cadastrados: number
          com_foto: number
          com_interesses: number
          conversas: number
          dias_por_pessoa: number
          entraram_semana: number
          roles_futuros: number
          stories_semana: number
          tribos_vivas: number
          voltaram: number
        }[]
      }
      palavras_de_ataque_a_grupo: { Args: never; Returns: string[] }
      palavras_de_xingamento: { Args: never; Returns: string[] }
      palavras_so_com_alvo: { Args: never; Returns: string[] }
      pedidos_da_tribo: {
        Args: { _teia: number }
        Returns: {
          avatar_url: string
          city: string
          nickname: string
          quando: string
          recado: string
          user_id: string
        }[]
      }
      perfil_de_amigo: {
        Args: { _id: string }
        Returns: {
          about: string
          avatar_figura: string
          avatar_url: string
          city: string
          cover_path: string
          estado: string
          estado_civil: string
          id: string
          idade: number
          interests: string[]
          nickname: string
          procurando: string[]
          video_path: string
        }[]
      }
      perfis_do_dia: {
        Args: never
        Returns: {
          pro: boolean
          restantes: number
          teto: number
          vistos: number
        }[]
      }
      peso_dos_interesses: {
        Args: never
        Returns: {
          interesse: string
          peso: number
        }[]
      }
      pessoas_para_combinar: {
        Args: {
          _estado_civil?: string
          _idade_max?: number
          _idade_min?: number
          _limite?: number
          _procurando?: string[]
          _uf?: string
        }
        Returns: {
          about: string
          afinidade: number
          avatar_url: string
          avatar_x: number
          avatar_y: number
          city: string
          cover_path: string
          cover_x: number
          cover_y: number
          em_comum: string[]
          estado: string
          estado_civil: string
          goals: string[]
          idade: number
          interests: string[]
          ja_me_curtiu: boolean
          looking_for: string
          mesma_cidade: boolean
          nickname: string
          online: boolean
          person_verified: boolean
          places: string[]
          procurando: string[]
          user_id: string
        }[]
      }
      pippo_puxa_assunto: { Args: never; Returns: string }
      pode_criar_role_na_tribo: {
        Args: { _quem: string; _tribo: number }
        Returns: boolean
      }
      pode_declarar_presenca: {
        Args: { _teia: number; _user: string }
        Returns: boolean
      }
      pode_falar_na_tribo: {
        Args: { _teia: number; _user: string }
        Returns: boolean
      }
      pode_ganhar_estrela: { Args: { _user: string }; Returns: boolean }
      pode_selar: { Args: { _de: string; _dono: string }; Returns: boolean }
      posso_entrar_na_tribo: { Args: { _teia: number }; Returns: boolean }
      posso_ver_a_mensagem: {
        Args: { _conversa: string; _tribo: string }
        Returns: boolean
      }
      premiar_convite_se_vingou: { Args: { _quem: string }; Returns: undefined }
      presenca_do_anfitriao: { Args: { _teia: number }; Returns: string }
      profile_stats: {
        Args: { _user: string }
        Returns: {
          connections: number
          followers: number
          following: number
          posts: number
          teias: number
          visible: boolean
        }[]
      }
      pulso_da_nommi: {
        Args: never
        Returns: {
          encontros_marcados: number
          entraram_semana: number
          mensagens_semana: number
          pessoas: number
          roles_abertos: number
          tribos: number
        }[]
      }
      purge_expired_stories: { Args: never; Returns: number }
      quem_combina_comigo: {
        Args: { _ints: string[] }
        Returns: {
          id: string
          interests: string[]
          nickname: string
        }[]
      }
      quem_eu_sigo: {
        Args: never
        Returns: {
          avatar: string
          cidade: string
          desde: string
          figura: string
          nome: string
          user_id: string
        }[]
      }
      quem_me_segue: {
        Args: never
        Returns: {
          avatar: string
          cidade: string
          desde: string
          eu_sigo_de_volta: boolean
          figura: string
          nome: string
          user_id: string
        }[]
      }
      quem_tem_curiosidade: { Args: never; Returns: number }
      quem_viu_meu_story: {
        Args: { _story: string }
        Returns: {
          avatar: string
          figura: string
          nome: string
          quando: string
          user_id: string
        }[]
      }
      radar_nearby: {
        Args: { _km?: number; _lat: number; _lng: number }
        Returns: {
          activity: string
          area: string
          avatar_url: string
          city: string
          km: number
          nickname: string
          place_name: string
          user_id: string
        }[]
      }
      registrar_aceite: {
        Args: { _alvo?: string; _documento: string; _versao: string }
        Returns: undefined
      }
      registrar_acesso: { Args: never; Returns: undefined }
      registrar_visita: { Args: never; Returns: undefined }
      responder_pedido: {
        Args: { _aceitar: boolean; _quem: string; _teia: number }
        Returns: string
      }
      responder_pessoa: {
        Args: { _para: string; _sim: boolean }
        Returns: string
      }
      resumo_da_moderacao: {
        Args: never
        Returns: {
          abertas: number
          analisadas: number
          arquivadas: number
          pessoas_denunciadas: number
        }[]
      }
      roles_da_tribo: {
        Args: { _tribo: number }
        Returns: {
          capacity: number
          city: string
          creator_nickname: string
          going_count: number
          i_am_creator: boolean
          i_am_going: boolean
          id: number
          ja_passou: boolean
          name: string
          place: string
          starts_at: string
          when_text: string
        }[]
      }
      saldo_pippins: {
        Args: never
        Returns: {
          a_vencer: number
          saldo: number
          vence_em: string
        }[]
      }
      sao_amigos: { Args: { _a: string; _b: string }; Returns: boolean }
      segredos_da_tribo: {
        Args: { _teia: number }
        Returns: {
          anonymous: boolean
          author_id: string
          avatar_url: string
          body: string
          created_at: string
          expires_at: string
          id: string
          mine: boolean
          nickname: string
        }[]
      }
      selo_de: {
        Args: { _quem: string }
        Returns: {
          concedido: boolean
          embaixadora: boolean
          pro: boolean
        }[]
      }
      selos_do_perfil: {
        Args: { _user: string }
        Returns: {
          eu_dei: boolean
          quantos: number
          selo: string
        }[]
      }
      sem_acento: { Args: { _t: string }; Returns: string }
      spend_boost: { Args: never; Returns: string }
      spend_invite_boost: { Args: { _invite_ref: string }; Returns: number }
      teia_has_room: { Args: { _teia: number }; Returns: boolean }
      tem_palavra: {
        Args: { _palavras: string[]; _t: string }
        Returns: boolean
      }
      tem_premium: { Args: { _quem?: string }; Returns: boolean }
      teto_do_descobrir: { Args: { _quem?: string }; Returns: number }
      texto_comparavel: { Args: { _t: string }; Returns: string }
      texto_simples: { Args: { _t: string }; Returns: string }
      tribo_e_aberta: { Args: { _teia: number }; Returns: boolean }
      tribo_publica: {
        Args: { _id: number }
        Returns: {
          about: string
          audience: string
          city: string
          cover_path: string
          cover_x: number
          cover_y: number
          dona: string
          entrada: string
          figurinha: string
          id: number
          missao: string
          name: string
          oficial: boolean
          quantas: number
          rule: string
          valores: string
          visao: string
        }[]
      }
      tribos_para_mim: {
        Args: { _limite?: number }
        Returns: {
          about: string
          category: string
          city: string
          em_comum: number
          goal: number
          i_am_member: boolean
          id: number
          member_count: number
          name: string
        }[]
      }
      usar_convite: { Args: { _code: string }; Returns: boolean }
      vagas_de_embaixadora: { Args: never; Returns: number }
      varre_meus_pippins: { Args: never; Returns: number }
      ve_contas_de_teste: { Args: never; Returns: boolean }
      videos_da_pagina: {
        Args: { _user: string }
        Returns: {
          de: string
          id: string
          path: string
          quando: string
          quem: string
          status: string
        }[]
      }
      virar_embaixadora: { Args: { _quem: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
