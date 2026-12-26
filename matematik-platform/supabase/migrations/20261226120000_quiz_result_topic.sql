-- Test sonucu tetikleyicisi, tanımadığı başlığı 'Doğrusal Denklemler'
-- ilerlemesine yazıyordu. Artık tanınmayan konuda user_progress'e yazılmaz;
-- çalışma oturumu (konusuz), seri ve rozet sürer. "Olasılığı" çekimi de
-- Olasılık sayılır. Mevcut satırlara dokunulmaz.
CREATE OR REPLACE FUNCTION public.handle_quiz_result_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    q_title TEXT;
    q_topic TEXT;
    old_mastery INTEGER;
    new_mastery INTEGER;
BEGIN
    -- 1. Quiz başlığını bul
    SELECT title INTO q_title FROM public.quizzes WHERE id = NEW.quiz_id;

    -- 2. Konuyu başlıktan tahmin et; tanınmazsa NULL kalır
    IF q_title ILIKE '%üslü%' THEN q_topic := 'Üslü İfadeler';
    ELSIF q_title ILIKE '%karekök%' OR q_title ILIKE '%köklü%' THEN q_topic := 'Kareköklü İfadeler';
    ELSIF q_title ILIKE '%çarpan%' THEN q_topic := 'Çarpanlar ve Katlar';
    ELSIF q_title ILIKE '%olasılı%' THEN q_topic := 'Olasılık';
    ELSIF q_title ILIKE '%veri%' THEN q_topic := 'Veri Analizi';
    ELSIF q_title ILIKE '%üçgen%' THEN q_topic := 'Üçgenler';
    -- Eskiden varsayılan dal üzerinden doğru yazılan gerçek konu
    ELSIF q_title ILIKE '%doğrusal denklem%' THEN q_topic := 'Doğrusal Denklemler';
    END IF;

    -- 3. Study Session (1 soru = ortalama 2 dakika)
    INSERT INTO public.study_sessions (user_id, activity_type, duration, topics)
    VALUES (NEW.user_id, 'test', NEW.total_questions * 2,
        CASE WHEN q_topic IS NULL THEN '{}'::text[] ELSE ARRAY[q_topic] END);

    -- 4. User Progress (Mastery Level), yalnız tanınan konuda
    IF q_topic IS NOT NULL THEN
        SELECT mastery_level INTO old_mastery FROM public.user_progress
        WHERE user_id = NEW.user_id AND topic = q_topic LIMIT 1;

        IF old_mastery IS NULL THEN
            old_mastery := 0;
        END IF;

        -- Her doğru cevap +2 ustalık puanı, max 100
        new_mastery := LEAST(100, old_mastery + (NEW.score / 10 * 2));

        INSERT INTO public.user_progress (user_id, topic, mastery_level, practice_count, last_practiced)
        VALUES (NEW.user_id, q_topic, new_mastery, 1, now())
        ON CONFLICT (user_id, topic) DO UPDATE
        SET mastery_level = EXCLUDED.mastery_level,
            practice_count = user_progress.practice_count + 1,
            last_practiced = now();
    END IF;

    -- 5. Streak Güncelleme
    UPDATE public.profiles
    SET current_streak = CASE
            WHEN last_active_date = CURRENT_DATE THEN current_streak -- Bugün zaten çalışmış
            WHEN last_active_date = CURRENT_DATE - INTERVAL '1 day' THEN current_streak + 1 -- Dün çalışmış, streak artar
            ELSE 1 -- Çok ara vermiş, baştan başlar
        END,
        last_active_date = CURRENT_DATE
    WHERE id = NEW.user_id;

    -- 6. İlk test rozeti ataması (Daha önce almadıysa)
    INSERT INTO public.user_badges (user_id, badge_type, badge_name, icon_name)
    VALUES (NEW.user_id, 'first_blood', 'İlk Adım', 'Target')
    ON CONFLICT (user_id, badge_type) DO NOTHING;

    RETURN NEW;
END;
$$;

-- Trigger tetiklenirken EXECUTE denetlenmez; hiçbir API rolü doğrudan çağıramaz.
REVOKE ALL ON FUNCTION public.handle_quiz_result_insert()
  FROM PUBLIC, anon, authenticated, service_role;
