"""Offline parser checks. No websites or saved reader data needed."""
import json
import unittest
from check_rules import Index, classify, verdict


class RuleTests(unittest.TestCase):
    def test_boundaries(self):
        for title in ("女娲补天技能挑战赛规则V9", "武林探秘图册V7", "女娲补天竞技赛规则V8征求意见稿",
                      "第二十五届女娲补天竞技赛规则V8", "女娲补天机器人排球竞技赛规则V9"):
            self.assertIsNone(classify(title))
        self.assertEqual(classify("第二十六届女娲补天竞技赛规则 V.10.1"),(2027,(10,1)))

    def test_hold(self):
        live=(2027,(4,),142)
        self.assertEqual(verdict([]),"incomplete")
        self.assertEqual(verdict([(2027,(3,),123)]),"incomplete")
        self.assertEqual(verdict([live,(2026,(6,),10)]),"current")
        self.assertEqual(verdict([live,(2027,(10,),99)]),"review")
        self.assertEqual(verdict([live,(2026,(7,),111)]),"review")
        self.assertEqual(verdict([live,(2027,(4,),1000)]),"review")
        self.assertEqual(verdict([live,(2027,(),1000)]),"review")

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
