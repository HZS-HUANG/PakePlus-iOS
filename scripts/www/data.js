(function () {
  function build(raw) {
    var subjects = [];
    var chapters = [];
    var questions = [];
    var kps = [];
    var subjectById = {};
    var chapterById = {};
    var questionById = {};
    var kpById = {};

    raw.forEach(function (s) {
      var subject = {
        id: s.id,
        name: s.name,
        short: s.short,
        code: s.code,
        tone: s.tone,
        desc: s.desc,
        qr: s.qr ? { code: s.qr.code, payload: s.qr.payload, image: s.qr.image } : null,
        chapterIds: [],
        kpCount: 0,
        questionCount: 0
      };
      s.chapters.forEach(function (c) {
        var chapter = {
          id: c.id,
          subjectId: s.id,
          title: c.title,
          intro: c.intro,
          kpIds: [],
          questionIds: []
        };
        c.kps.forEach(function (k, ki) {
          var kp = {
            id: c.id + '-k' + (ki + 1),
            subjectId: s.id,
            chapterId: c.id,
            index: ki,
            title: k[0],
            body: k[1],
            exam: k[2]
          };
          kps.push(kp);
          kpById[kp.id] = kp;
          chapter.kpIds.push(kp.id);
          subject.kpCount += 1;
        });
        c.qs.forEach(function (q, qi) {
          var question = {
            id: c.id + '-q' + (qi + 1),
            subjectId: s.id,
            chapterId: c.id,
            kpId: c.id + '-k' + ((q.k || 0) + 1),
            index: qi,
            type: q.t,
            difficulty: q.d,
            stem: q.s,
            options: q.o.slice(),
            answer: q.a.slice().sort(function (a, b) { return a - b; }),
            explanation: q.e
          };
          questions.push(question);
          questionById[question.id] = question;
          chapter.questionIds.push(question.id);
          subject.questionCount += 1;
        });
        chapters.push(chapter);
        chapterById[chapter.id] = chapter;
        subject.chapterIds.push(chapter.id);
      });
      subjects.push(subject);
      subjectById[subject.id] = subject;
    });

    return {
      subjects: subjects,
      chapters: chapters,
      questions: questions,
      kps: kps,
      subjectById: subjectById,
      chapterById: chapterById,
      questionById: questionById,
      kpById: kpById,
      totals: {
        subjects: subjects.length,
        chapters: chapters.length,
        kps: kps.length,
        questions: questions.length
      }
    };
  }

  window.STUDY = build(window.STUDY_RAW || []);
  window.STUDY_QR = build(window.STUDY_QR_RAW || []);
})();
