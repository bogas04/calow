import {
  Box,
  ChakraProps,
  Flex,
  FormControl,
  FormHelperText,
  Grid,
  Icon,
  IconButton,
  Link as ChakraLink,
} from "../components/ui";
import Link from "next/link";
import { useRouter } from "next/router";
import { MouseEvent, MouseEventHandler, useDeferredValue, useEffect, useMemo, useState } from "react";

import { CgCalendarToday, CgGlassAlt as WaterGlassIcon } from "react-icons/cg";
import { ACTIONS, inititalNutrition, Store, useStore } from "../store";
import EmptyArt from "../svg/EmptyArt";
import { getClosestDatasetKey } from "../util/dom";
import { getDateFromDateKey, getDateKey } from "../util/time";

import { CloseIcon, InfoIcon } from "../components/icons";
import { showConfirm } from "../components/appDialogController";
import { BiStats } from "react-icons/bi";
import { BsDropletFill, BsDropletHalf, BsStars } from "react-icons/bs";
import AIDayInsightsSheet from "../components/AIDayInsights";
import DateBar from "../components/DateBar";
import ExpandedItemNutritionModal from "../components/ExpandedItemNutritionModal";
import { Page } from "../components/layouts";
import { LoadingContainer } from "../components/LoadingContainer";
import MealNutrition from "../components/MealNutrition";
import { Meter } from "../components/Meter";
import NutritionBar from "../components/NutritionBar";
import { useGeminiApiKey } from "../components/useGeminiApiKey";
import { DAY, TODAY } from "../constants/date";
import { getDietPreferenceLabel } from "../util/preferences";

// Disabled due to low usage.
const isWaterEnabled = false;
export default function HomePage() {
  const router = useRouter();
  const date = useMemo(() => {
    if (typeof router.query.date === "undefined") {
      return TODAY;
    }
    return getDateFromDateKey(router.query.date as string)?.getTime() || TODAY;
  }, [router.query.date]);
  const setDate = (date: number) => {
    router.push({ query: { date: getDateKey(date) } });
  };

  const [isInfoModalOpen, setInfoModalOpen] = useState(false);
  const [isDayInsightsOpen, setDayInsightsOpen] = useState(false);
  const {
    dispatch,
    body,
    bookmarks,
    goal,
    logs,
    nutrition,
    micro,
    preferences,
    water,
    log: actualLog,
  } = useStore(date);
  const { apiKey: geminiApiKey, hasApiKey: hasGeminiKey } = useGeminiApiKey();
  const isSelectedDateToday = date > TODAY - DAY;

  /**
   * Log can be quite big, and we are pretty okay with interruptions
   * in rendering due to user input, such as tapping a button
   */
  const log = useDeferredValue(actualLog);
  /**
   * While we're letting user input interrupt rendering, we need to
   * let user know that the data is stale
   */
  const isLogLoading = log !== actualLog && actualLog.length !== 0;

  const onAddWater = () => {
    dispatch({
      type: ACTIONS.ADD_MEAL_ENTRY,
      payload: {
        entry: {
          name: "Water",
          water: 240,
          nutrition: inititalNutrition,
          timestamp: Date.now(),
          totalWeight: 240,
          portionWeight: 240,
          items: [],
        },
      },
    });
  };

  const onDelete: MouseEventHandler<HTMLButtonElement> = async (e) => {
    const index = getMealIndexFromMenuButton(e);
    const meal = log[index];

    if (
      await showConfirm(
        `Are you sure you want to delete "${meal.name}" with ${meal.items.length} item${
          meal.items.length === 1 ? "" : "s"
        } and ${meal.nutrition.calories} kCal?`
      )
    ) {
      dispatch({
        type: ACTIONS.DELETE_MEAL_ENTRY,
        payload: {
          index,
          timestamp: date,
        },
      });
    }
  };

  const onRepeat: MouseEventHandler<HTMLButtonElement> = (e) => {
    const index = getMealIndexFromMenuButton(e);
    const meal = log[index];

    dispatch({
      type: ACTIONS.SET_MEAL_ENTRY_ITEMS,

      payload: {
        name: meal.name,
        addedItems: meal.items,
        totalWeight: meal.totalWeight,
        portionWeight: meal.portionWeight,
      },
    });

    router.push("/meal-entry");
  };

  const onBookmark: MouseEventHandler<HTMLButtonElement> = (e) => {
    const index = getMealIndexFromMenuButton(e);
    const bookmarked = isBookmarked(bookmarks, date, index);

    dispatch({
      type: bookmarked ? ACTIONS.REMOVE_BOOKMARK : ACTIONS.ADD_BOOKMARK,
      payload: { date: getDateKey(date), index },
    });
  };

  const onEdit: MouseEventHandler<HTMLButtonElement> = (e) => {
    const index = getMealIndexFromMenuButton(e);
    const meal = log[index];

    dispatch({
      type: ACTIONS.SET_MEAL_ENTRY_ITEMS,

      payload: {
        name: meal.name,
        addedItems: meal.items,
        totalWeight: meal.totalWeight,
        portionWeight: meal.portionWeight,
      },
    });

    router.push({ pathname: "/meal-entry", query: { edit: 1, index, forDate: getDateKey(date) } });
  };

  function onInfoClick() {
    setInfoModalOpen(true);
  }
  function onInfoModalClose() {
    setInfoModalOpen(false);
  }

  return (
    <Page h="100%">
      <Flex className="flex-col lg:flex-row" justify="space-between" h="100%">
        <Box
          className="w-full lg:w-[22rem] lg:flex-none lg:mr-8 lg:pr-8 lg:border-r lg:border-gray-300"
          mb="2"
        >
          <Box w="full" maxW="22rem" mx="auto">
            <Meter nutrition={nutrition} goal={goal.nutrition} />
          </Box>
          <Flex justify="flex-end" mt="-10" mb="-2" w="90%">
            <Flex justify="flex-end">
              <IconButton
                aria-label="Micronutrient information"
                color="gray.400"
                variant="ghost"
                rounded="full"
                icon={<InfoIcon />}
                onClick={onInfoClick}
              />
              <IconButton
                aria-label="Micronutrient information"
                color="gray.400"
                variant="ghost"
                rounded="full"
                icon={<BiStats />}
                onClick={() => router.push("/journal")}
              />
            </Flex>
          </Flex>

          <Flex fontWeight="bold" justify="center" align="center" mb="6">
            <NutritionBar nutrition={nutrition} micro={micro} />
          </Flex>

          {isWaterEnabled && (
            <Grid overflow="auto" mx={[-4]} p="4" autoColumns="1fr" autoFlow="column" gap={2} my={4}>
              <Icon
                minW={10}
                color={goal.water > water ? "gray.400" : "gray.800"}
                as={goal.water > water ? BsDropletHalf : BsDropletFill}
              />
            </Grid>
          )}

          <div className="my-4">
            <DateBar date={date} onChange={setDate} />
          </div>
        </Box>

        <LoadingContainer
          isLoading={isLogLoading}
          className="min-w-0 flex-1 py-1 pb-[40%] lg:py-10 lg:pb-24"
        >
          {log.length === 0 && (
            <Box h={["auto", "30vh"]} textAlign="center">
              <FormControl>
                <FormHelperText textAlign="center" mb="2">
                  You&apos;ve no entries for the day.
                </FormHelperText>
              </FormControl>
              <Box w="full" maxW="40rem" mx="auto">
                <EmptyArt
                  role="img"
                  aria-label="A person enjoying a meal at an oversized table"
                  style={{ display: "block", width: "100%", height: "auto" }}
                />
              </Box>
            </Box>
          )}
          <div className="gap-4 flex flex-col">
            {log.map((meal, index) => (
              <Box key={index} {...{ [`data-${MEAL_INDEX_DATA_ATTR}`]: index }}>
                <MealNutrition
                  meal={meal}
                  onDelete={onDelete}
                  onEdit={onEdit}
                  onRepeat={onRepeat}
                  onBookmark={onBookmark}
                  bookmarked={isBookmarked(bookmarks, date, index)}
                />
              </Box>
            ))}
          </div>
        </LoadingContainer>

        {isSelectedDateToday ? (
          <Grid {...FABContainerProps} autoFlow="row" gap={2}>
            {hasGeminiKey && log.length > 0 && (
              <IconButton
                {...AIInsightsFABProps}
                aria-label="Get AI day insights"
                icon={<BsStars size="22" />}
                onClick={() => setDayInsightsOpen(true)}
              />
            )}
            {isWaterEnabled && (
              <IconButton
                variant="ghost"
                {...FABProps}
                height="10"
                width="10"
                type="button"
                bg="blue.600"
                aria-label="Add water glass"
                onClick={onAddWater}
                justifySelf="center"
                icon={<WaterGlassIcon size="20" />}
              />
            )}
            <Link href={{ pathname: "/meal-entry", query: { forDate: getDateKey(date) } }}>
              <ChakraLink {...FABProps} title="Add log item" userSelect="none" textDecoration="none">
                +
              </ChakraLink>
            </Link>
          </Grid>
        ) : (
          <Grid {...FABContainerProps} autoFlow="row" gap={2}>
            {hasGeminiKey && log.length > 0 && (
              <IconButton
                {...AIInsightsFABProps}
                aria-label="Get AI day insights"
                icon={<BsStars size="22" />}
                onClick={() => setDayInsightsOpen(true)}
              />
            )}
            <IconButton
              variant="ghost"
              {...FABProps}
              height="10"
              width="10"
              type="button"
              bg="blue.600"
              aria-label="Add water glass"
              onClick={() => setDate(TODAY)}
              justifySelf="center"
              icon={<CgCalendarToday size={"25"} />}
            />
            <Link href={{ pathname: "/meal-entry", query: { forDate: getDateKey(date) } }}>
              <ChakraLink {...FABProps} title="Add log item" userSelect="none">
                +
              </ChakraLink>
            </Link>
          </Grid>
        )}
      </Flex>

      <ExpandedItemNutritionModal
        hideWeight
        item={{
          name: "Nutrition of the day",
          icon: "🍽",
          nutrition,
          micro,
          weight: 100,
        }}
        onClose={onInfoModalClose}
        isOpen={isInfoModalOpen}
      />

      <MonthlyBackupReminder hasData={Object.values(logs).some((entries) => entries.length > 0)} />

      {geminiApiKey && (
        <AIDayInsightsSheet
          apiKey={geminiApiKey}
          body={body}
          dietPreference={getDietPreferenceLabel(preferences.diet)}
          goal={goal}
          goalNutrition={goal.nutrition}
          isOpen={isDayInsightsOpen}
          log={log}
          micro={micro}
          nutrition={nutrition}
          onClose={() => setDayInsightsOpen(false)}
        />
      )}
    </Page>
  );
}

HomePage.pageTitle = "Home";

const FABContainerProps: ChakraProps = {
  position: "fixed",
  zIndex: 10,
  right: 0,
  bottom: 0,
  mx: 4,
  my: 20,
};

const FABProps: ChakraProps = {
  height: "16",
  width: "16",
  fontSize: "3xl",
  fontWeight: "100",
  display: "flex",
  alignItems: "center",
  textdecorationLine: "none",
  justifyContent: "center",
  _hover: {
    textdecorationLine: "none",
    textDecoration: "none",
    boxShadow: "lg",
  },
  borderRadius: "50%",
  bg: "green.400",
  color: "white",
};

const AIInsightsFABProps: ChakraProps = {
  height: "12",
  width: "12",
  justifySelf: "center",
  borderRadius: "50%",
  bg: "white",
  color: "green.500",
  border: "1px solid",
  borderColor: "green.100",
  boxShadow: "0 10px 24px rgba(72, 187, 120, 0.24)",
  _hover: {
    bg: "green.50",
    color: "green.600",
    boxShadow: "0 12px 28px rgba(72, 187, 120, 0.3)",
  },
  _active: {
    bg: "green.100",
  },
};

const BACKUP_REMINDER_KEY = "calow_last_backup_reminder";
const BACKUP_REMINDER_INTERVAL = 30 * DAY;

function MonthlyBackupReminder({ hasData }: { hasData: boolean }) {
  const [shouldShow, setShouldShow] = useState(false);
  const [lastRemindedAt, setLastRemindedAt] = useState<number | null>(null);

  useEffect(() => {
    if (!hasData) return;

    const lastReminder = Number(localStorage.getItem(BACKUP_REMINDER_KEY));
    const isDue = !lastReminder || Date.now() - lastReminder >= BACKUP_REMINDER_INTERVAL;
    if (isDue) {
      setLastRemindedAt(lastReminder || null);
      localStorage.setItem(BACKUP_REMINDER_KEY, String(Date.now()));
      setShouldShow(true);
    }
  }, [hasData]);

  if (!shouldShow) return null;

  const lastReminderLabel = lastRemindedAt
    ? new Date(lastRemindedAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "Never";

  return (
    <div className="fixed inset-0 z-20 flex items-end bg-slate-900/30 animate-overlay-in">
      <section className="w-full rounded-t-[24px] border border-green-100 bg-white p-6 pb-8 shadow-2xl animate-sheet-in sm:mx-auto sm:max-w-[560px]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[.07em] text-green-600">Monthly backup</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Keep your food history safe</h2>
          </div>
          <IconButton
            aria-label="Dismiss backup reminder"
            icon={<CloseIcon />}
            variant="ghost"
            onClick={async () => {
              if (
                await showConfirm(
                  "Hide this reminder? Calow will check in again in about a month. Back up your data first if you have not already."
                )
              ) {
                setShouldShow(false);
              }
            }}
          />
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Your data stays on this device. Export a copy regularly so your history is available if you change or reset
          your browser.
        </p>
        <p className="mt-3 text-xs text-slate-500">Last backup reminder: {lastReminderLabel}</p>
        <Link href="/settings?export=1" passHref>
          <ChakraLink
            className="mt-5 flex min-h-[46px] items-center justify-center rounded-[10px] bg-green-500 px-4 font-bold no-underline hover:bg-green-600 hover:no-underline"
            style={{ color: "white" }}
          >
            Back up my data
          </ChakraLink>
        </Link>
      </section>
    </div>
  );
}

function getMealIndexFromMenuButton(e: MouseEvent<HTMLButtonElement>) {
  const itemIndex = getClosestDatasetKey(e, MEAL_INDEX_DATA_ATTR);
  if (itemIndex === null || itemIndex === undefined) {
    throw new Error("This shouldn't have happened.\nCouldn't find proper meal position.");
  }
  const index = Number(itemIndex);

  return index;
}

const MEAL_INDEX_DATA_ATTR = "mealindex";

function isBookmarked(bookmarks: Store["bookmarks"], date: number, index: number) {
  return typeof bookmarks.find((x) => x.date === getDateKey(date) && x.index === index) !== "undefined";
}
