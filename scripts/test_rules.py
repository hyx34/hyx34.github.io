"""Offline parser checks. No websites or saved reader data needed."""
import json
import unittest
from unittest.mock import patch
from check_rules import Index, classify, verdict, check_baseline, browser_index


class RuleTests(unittest.TestCase):
    def test_boundaries(self):
        for title in ("女娲补天技能挑战赛规则V9", "武林探秘图册V7", "女娲补天竞技赛规则V8征求意见稿",
                      "第二十五届女娲补天竞技赛规则V8", "女娲补天机器人排球竞技赛规则V9"):
            self.assertIsNone(classify(title))
        self.assertEqual(classify("第二十六届女娲补天竞技赛规则 V.10.1"),(2027,(10,1)))

    def test_baseline(self):
        self.assertIn("ABUIABA9GAAg4uuc2QYorIuL5QQ.pdf", check_baseline())

    def test_both_file_routes(self):
        import check_rules as checker
        from contextlib import redirect_stdout
        import io
        title = "第二十六届女娲补天竞技赛规则V4"
        valid = Index().parse_lines([title])
        with patch("sys.argv", ["check_rules.py"]), patch("check_rules.page", return_value=valid), \
                patch("check_rules.fetch") as get, redirect_stdout(io.StringIO()):
            for outcome, status in [([checker.DIGEST]*2, 0), ([OSError(),checker.DIGEST], 3),
                                    ([checker.DIGEST,"changed"], 2)]:
                get.reset_mock()
                get.side_effect = outcome
                self.assertEqual(checker.main(), status)
                self.assertEqual([c.args[0] for c in get.call_args_list], [check_baseline(), checker.PREVIEW])

    def test_copied_notices(self):
        name = "第二十六届全国大学生机器人大赛女娲补天竞技赛规则"
        titles = [name + "Ｖ４", name + "V3", name + "V4", "武林探秘竞技赛规则V6.pdf"]
        self.assertEqual(verdict(Index().parse_lines(titles).entries), "current")
        self.assertEqual(len(Index().parse_lines(titles).entries), 3)
        self.assertEqual(classify(name + "V4 2026-12-23 " + name + "V4.pdf"), (2027, (4,)))
        self.assertEqual(classify(name + "V102027年1月8日"), (2027, (10,)))
        self.assertEqual(verdict(Index().parse_lines(titles + [name + "（V5）"]).entries), "review")
        self.assertEqual(verdict(Index().parse_lines(["武林探秘竞技赛规则V7"]).entries), "review")
        self.assertEqual(verdict(Index().parse("<div>" + name + "V4</div><script>" +
                                 name + "V9</script>").entries), "current")
        self.assertEqual(verdict(Index().parse("页面暂不可用").entries), "incomplete")

    def test_hold(self):
        live=(2027,(4,),142)
        self.assertEqual(verdict([]),"incomplete")
        self.assertEqual(verdict([(2027,(3,),123)]),"incomplete")
        self.assertEqual(verdict([live,(2026,(6,),86)]),"current")
        self.assertEqual(verdict([live,(2027,(10,),99)]),"review")
        self.assertEqual(verdict([live,(2026,(7,),111)]),"review")
        self.assertEqual(verdict([live,(2027,(4,),1000)]),"review")
        self.assertEqual(verdict([live,(2027,(),1000)]),"review")

    @patch("check_rules.shutil.which", return_value="/usr/bin/google-chrome")
    @patch("check_rules.subprocess.run")
    def test_rendered_index(self, run, _chrome):
        run.return_value.stdout = "<div>女娲补天竞技赛规则V5</div>".encode()
        with patch("builtins.print"):
            self.assertEqual(verdict(browser_index().entries), "review")
        self.assertNotIn("--no-sandbox", run.call_args[0][0])

    def test_links(self):
        header = "第二十六届全国大学生机器人大赛女娲补天竞技赛规则V4"
        a = '<a href="/sys-nd/142.html"><b>'+header+'</b></a>'
        album = '<a href="https://m.alltuu.com/album/abc123/456?menu=live">【图片直播】ROBOCON</a>'
        meta = dict(aid=30049936,id=142,title=header,attachIds='["ABUIABA9example"]')
        reader = Index().parse(a+a+a.replace('/sys-', 'https://example.org/sys-')+album+json.dumps(meta,separators=(',',':')))
        self.assertEqual(len(reader.entries),1)
        self.assertEqual(len(reader.entries[2027,(4,),142]),1)
        self.assertEqual(reader.albums,{"https://m.alltuu.com/album/abc123"})
        self.assertEqual(verdict(reader.entries),"current")


if __name__ == "__main__":
    unittest.main()
