<?php
declare(strict_types=1);

function am_bilingual(string $text): string
{
    $map = [
        '~^Hello (.+),$~u' => 'ሰላም $1፣',
        '~^Hello,$~u' => 'ሰላም፣',
        '~^Use this code to verify your email address: (\d+)$~u' => 'ኢሜይልዎን ለማረጋገጥ ይህን ኮድ ይጠቀሙ፦ $1',
        '~^Use this code to reset your password: (\d+)$~u' => 'የይለፍ ቃልዎን ለመቀየር ይህን ኮድ ይጠቀሙ፦ $1',
        '~^It expires in (\d+) minutes.*$~u' => 'ኮዱ ከ$1 ደቂቃ በኋላ ጊዜው ያልፋል፤ የሚሠራውም አንድ ጊዜ ብቻ ነው። እርስዎ ካልጠየቁ ይህን ኢሜይል ችላ ይበሉ።',
        '~^Your sealed bid of ETB ([\d,.]+) for (.+) has been recorded\.$~u' => 'ለ$2 ያቀረቡት የ$1 ብር የታሸገ ዋጋ ተመዝግቧል።',
        '~^A verified contractor submitted a bid.*$~u' => 'የተረጋገጠ ተቋራጭ ጨረታ አስገብቷል። ዋጋው እስከ መጨረሻው ቀን የታሸገ ነው።',
        '~^Your bid for (.+) was shortlisted\.$~u' => 'ለ$1 ያቀረቡት ጨረታ ለአጭር ዝርዝር ተመርጧል።',
        '~^Your bid was selected for: (.+)\.$~u' => 'ጨረታዎ ተመርጧል፦ $1።',
        '~^Thank you for bidding on: (.+)\.$~u' => 'ስለተወዳደሩ እናመሰግናለን፦ $1።',
        '~^Huluchereta editorial team has verified.*$~u' => 'የሁሉጨረታ አርታዒ ቡድን ሰነዶችዎን አረጋግጦ መለያዎን አንቅቷል።',
        '~^Bid submission for (.+) closes on (.+)\.$~u' => 'የ$1 ጨረታ ማስገቢያ $2 ይዘጋል።',
    ];
    $am = [];
    foreach (explode("\n", $text) as $line) {
        foreach ($map as $rx => $out) {
            if (preg_match($rx, $line)) { $am[] = preg_replace($rx, $out, $line); break; }
        }
    }
    return $am ? $text . "\n\n----------\n\n" . implode("\n", $am) : $text;
}
