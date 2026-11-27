import unittest

import server


class ResponseTimeoutTests(unittest.TestCase):
    def setUp(self):
        self.db = {"users": {}, "groups": {}, "matches": []}

    def group(self, code, size=1, *, queued=True):
        members = [f"{code}{index}" for index in range(size)]
        for member in members:
            self.db["users"][member] = server.user(member, "단국대학교")
        self.db["groups"][code] = {
            "kind": "소개팅" if size == 1 else "과팅",
            "size": size,
            "queued": queued,
            "rejected": [],
            "members": members,
        }
        return members[0]

    def offer(self, size=1, *, accepted=True):
        a = self.group("A", size, queued=False)
        b = self.group("B", size, queued=False)
        offer = {"phase": "offer", "groups": ["A", "B"], "captains": [a, b],
                 "accepted": {b: True} if accepted else {}}
        return offer

    def test_timeout_skips_only_unresponsive_side_then_restores_it(self):
        for size in (1, 3):
            with self.subTest(size=size):
                self.setUp()
                offer = self.offer(size)
                server.decline(self.db, offer, timed_out=True)
                self.assertEqual(offer["phase"], "declined")
                self.assertTrue(server.view(self.db, "A0")["group"]["skipNextRound"])
                self.assertFalse(server.view(self.db, "B0")["group"]["skipNextRound"])
                self.group("C", size)
                self.group("D", size)
                server.allocate(self.db, False)
                self.assertEqual(self.db["matches"][0]["groups"], ["B", "D"])
                self.assertTrue(self.db["groups"]["A"]["queued"])
                self.assertFalse(server.view(self.db, "A0")["group"]["skipNextRound"])
                server.allocate(self.db, False)
                self.assertEqual(self.db["matches"][1]["groups"], ["A", "C"])
                self.assertFalse(any(person["usage"] for person in self.db["users"].values()))

    def test_both_unresponsive_sides_skip(self):
        offer = self.offer(accepted=False)
        server.decline(self.db, offer, timed_out=True)
        self.group("C")
        self.group("D")
        server.allocate(self.db, False)
        self.assertEqual(self.db["matches"][0]["groups"], ["C", "D"])
        self.assertTrue(self.db["groups"]["A"]["queued"])
        self.assertTrue(self.db["groups"]["B"]["queued"])

    def test_reject_keeps_both_sides_eligible_for_next_round(self):
        offer = self.offer(accepted=False)
        server.decline(self.db, offer)
        self.group("C")
        self.group("D")
        server.allocate(self.db, False)
        self.assertEqual([item["groups"] for item in self.db["matches"]], [["A", "D"], ["B", "C"]])

    def test_recreating_group_does_not_clear_captain_exclusion(self):
        offer = self.offer()
        server.decline(self.db, offer, timed_out=True)
        self.db["groups"]["B"]["queued"] = False
        self.db["groups"]["A-new"] = self.db["groups"].pop("A")
        self.db["groups"]["A-new"].pop("skipNextRound")
        self.group("C")
        server.allocate(self.db, False)
        self.assertFalse(self.db["matches"])
        server.allocate(self.db, False)
        self.assertEqual(self.db["matches"][0]["groups"], ["A-new", "C"])
