// Adaptive Timed Challenge
router.get("/challenge/adaptive", requireAuth, async (req, res) => {
  try {
    const qs = await buildAdaptiveSet(req.user.id, 10);

    res.json({
      timeLimit: 120,
      questions: qs.map((q) => {
        const o = q.toObject();
        delete o.answer;
        return o;
      }),
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});