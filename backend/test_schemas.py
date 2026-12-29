"""Response contract checks without starting the app or accessing a database."""

from datetime import datetime
from types import SimpleNamespace
from unittest import TestCase

from backend.schemas import ScanAdminResponse


class AdminDirectoryTest(TestCase):
    def test_roll_number_stays_a_string_for_promoted_accounts(self):
        for stored, expected in [(None, ""), ("AV123", "AV123")]:
            with self.subTest(stored=stored):
                account = SimpleNamespace(
                    id="test",
                    full_name="Local Test",
                    college_email="test@example.org",
                    roll_number=stored,
                    phone_number="0000000000",
                    created_at=datetime(2026, 1, 1),
                )
                response = ScanAdminResponse.model_validate(account)
                self.assertEqual(response.model_dump()["roll_number"], expected)
                self.assertEqual(account.roll_number, stored)
