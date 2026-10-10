import { Box, Heading, Link, ListItem, Text, UnorderedList, VStack } from "../../components/ui";
import HelpLayout from "../../components/HelpLayout";

function EncodedUrlFormatPage() {
  return (
    <HelpLayout>
      <Box w="full" maxW="64rem" mx="auto" px={[4, 6]} py={[6, 10]}>
        <VStack align="stretch" spacing={6}>
          <Box>
            <Text color="green.600" fontSize="sm" fontWeight="semibold" textTransform="uppercase">
              Calow reference
            </Text>
            <Heading as="h1" size="xl" mt={2}>
              Encoded meal URL format
            </Heading>
            <Text mt={3} color="gray.600">
              This page describes how Calow creates and reads meal-sharing links. New links use V3; the reader also
              accepts older V1 and V2 links.
            </Text>
          </Box>

          <Box>
            <Heading as="h2" size="md" mb={2}>
              Current format: V3
            </Heading>
            <Text>
              V3 is stored in the <code>m</code> query parameter. After URL decoding, its value starts with{" "}
              <code>3</code>, followed by a compact structured payload. A simplified example is{" "}
              <code>3&#123;n:&#123;j:755;c:138;p:29;f:10&#125;;i:[...]&#125;</code>.
            </Text>
            <UnorderedList mt={3} pl={5} className="list-disc space-y-2">
              <ListItem>
                Objects use braces; arrays use brackets; fields and array items are separated by semicolons.
              </ListItem>
              <ListItem>Keys and values are separated by a colon. Numbers are written without JSON quotes.</ListItem>
              <ListItem>
                Spaces in strings become dots. Other ASCII punctuation is escaped as a hyphen and two-digit hex code,
                such as <code>-2D</code> for a hyphen and <code>-2A</code> for an asterisk.
              </ListItem>
              <ListItem>
                Unicode characters, including emoji, remain readable in the payload and are URI-encoded for the URL.
              </ListItem>
              <ListItem>
                The whole payload is URI-encoded; parentheses receive explicit escaping for compatibility with sharing
                apps.
              </ListItem>
            </UnorderedList>
          </Box>

          <Box>
            <Heading as="h2" size="md" mb={2}>
              Field keys
            </Heading>
            <Text mb={3}>V3 and V2 shorten known field names. Unlisted keys are retained as written.</Text>
            <Box as="dl" display="grid" gridTemplateColumns="repeat(2, minmax(0, 1fr))" gap={2}>
              {[
                ["calories", "j"],
                ["carbohydrates", "c"],
                ["protein", "p"],
                ["fat", "f"],
                ["items", "i"],
                ["nutrition", "n"],
                ["name", "nm"],
                ["weight", "w"],
                ["micro", "m"],
                ["fiber", "fb"],
                ["calcium", "ca"],
                ["saturated fats", "sf"],
                ["sodium", "na"],
                ["totalWeight", "tw"],
                ["portionWeight", "pw"],
                ["icon", "ic"],
                ["timestamp", "t (omitted when creating links)"],
              ].map(([field, key]) => (
                <Box key={field} as="div" display="contents">
                  <Box as="dt" fontWeight="semibold">
                    {field}
                  </Box>
                  <Box as="dd">
                    <code>{key}</code>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>

          <Box>
            <Heading as="h2" size="md" mb={2}>
              Meal and item data
            </Heading>
            <UnorderedList pl={5} className="list-disc space-y-2">
              <ListItem>
                A meal includes its name, total weight, portion weight, nutrition, micros, and item list. Each item can
                include its name, icon, weight, nutrition, and micros.
              </ListItem>
              <ListItem>
                Item micro values are expected to be per 100 g. The encoder serializes them as stored; it does not
                recalculate meal-level micro totals during ordinary encoding.
              </ListItem>
              <ListItem>
                The encoder rounds numeric values to two decimal places and omits null or undefined fields. It omits
                timestamps and internal calorie-delta fields from V2/V3 payloads.
              </ListItem>
              <ListItem>
                When the full generated URL reaches 2,000 characters, the encoder retries with a compressed meal: one
                summary item representing the meal portion.
              </ListItem>
              <ListItem>
                On reading, legacy payloads whose meal-level micro values exactly match the sum of item micro values are
                normalized from item totals to per-100-g values. Other payloads are preserved as encoded.
              </ListItem>
            </UnorderedList>
          </Box>

          <Box>
            <Heading as="h2" size="md" mb={2}>
              Backward compatibility
            </Heading>
            <UnorderedList pl={5} className="list-disc space-y-2">
              <ListItem>
                V1 uses the <code>shared_meal</code> parameter with URI-encoded JSON. If that URL is too long, it
                retries using the compressed meal representation.
              </ListItem>
              <ListItem>
                V2 uses <code>m</code> with URI-encoded JSON and shortened keys. V3 is identified by the <code>3</code>{" "}
                prefix in <code>m</code>; otherwise the reader tries V2, then V1.
              </ListItem>
              <ListItem>
                V1 and V2 remain readable for old links, but the share dialog now creates V3 links by default.
              </ListItem>
              <ListItem>
                The reader checks for V3 first by its prefix, then attempts V2 from <code>m</code>, then V1 from{" "}
                <code>shared_meal</code>.
              </ListItem>
            </UnorderedList>
          </Box>

          <Text fontSize="sm" color="gray.600">
            Implementation reference: <Link href="https://github.com/bogas04/calow">Calow source</Link>, especially{" "}
            <code>src/components/shareableMealLink/parsers.ts</code>, <code>shareableMealLink.ts</code>, and the link
            tests.
          </Text>
        </VStack>
      </Box>
    </HelpLayout>
  );
}

EncodedUrlFormatPage.pageTitle = "Encoded URL Format";
EncodedUrlFormatPage.hideFooter = true;

export default EncodedUrlFormatPage;
