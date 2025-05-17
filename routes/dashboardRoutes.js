const express = require('express');
const router = express.Router();
const {dashboard, decline, accept, uploadICS} = require('../controllers/dashboardController');
const { createNewUser, findUser, findUserWithLike, insertUser, getUserMeetings, getUserInvitations } = require('../models/user');
const { Meeting, findMeeting, getMeetingUsers, removeInvitation, acceptInvitation, createMeeting } = require('../models/event');

router.get("/dashboard", dashboard);

router.get("/api/invitations", async (req, res) => {
    if(!req.session.user) !req.session.user.email;
    let result = await getUserInvitations(req.session.user.email);
    //Pour avoir les conflits liée au calendrier fournis en .ics
    if (req.session.calendarConflicts) {
        for (let row of result) {
          row.hasConflict = !!req.session.calendarConflicts[row.id];
        }
      }

    for(let row of result){
        row.users = await getMeetingUsers(row);
    }
    res.json(result);
});

router.get("/api/invitations/:id/conflicts", (req, res) => {
    const invitationId = req.params.id;
    
    if (!req.session.calendarConflicts || !req.session.calendarConflicts[invitationId]) {
      return res.json({ conflicts: [] });
    }
    
    res.json({ conflicts: req.session.calendarConflicts[invitationId] });
  });

router.post("/api/invitations/accept", accept);

router.post("/api/invitations/decline", decline);

router.get("/api/participations", async (req,res) => {
    let result = await getUserMeetings(req.session.user.email);
    for(let row of result){
        row.users = await getMeetingUsers(row);
    }
    res.json(result);
});

router.post("/api/upload-ics", uploadICS);

module.exports = router;